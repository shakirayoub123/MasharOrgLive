const path = require("path");
const PDFDocument = require("pdfkit");
const bidi = require("bidi-js")();
const { DECLARATIONS, fillSections } = require("./mentorProfileFields");

const ASSETS = path.join(__dirname, "../assets/mentor-profile");
const NAVY = "#16157B";
const ORANGE = "#F59A0C";
const INK = "#1E2230";
const MUTED = "#5D6270";
const FIELD = "#F4F5F8";
const LINE = "#CDD1DE";

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 36;
const CONTENT_W = PAGE_W - MARGIN * 2;
const BOTTOM = PAGE_H - 44; // space kept for the footer
const GAP = 14;

/* ── Text: wrapping, Latin/Arabic font switching and right-to-left order ── */

function createTextEngine(doc) {
    const loaded = {};
    for (const font of ["regular", "arabic"]) {
        doc.font(font);
        loaded[font] = doc._font.font;
    }
    const covers = (font, char) => loaded[font].hasGlyphForCodePoint(char.codePointAt(0));

    // Drop characters neither font can draw (emoji and similar).
    const clean = (text) =>
        [...text.replace(/\t/g, " ")]
            .filter((c) => c === "\n" || covers("regular", c) || covers("arabic", c))
            .join("");

    // Split one line into runs, in the order they appear on the page from left to right.
    const toRuns = (line, dir, latinFont) => {
        const embedding = bidi.getEmbeddingLevels(line, dir);
        const runs = [];
        for (const i of bidi.getReorderedIndices(line, embedding)) {
            const rtl = embedding.levels[i] % 2 === 1;
            const wanted = rtl ? "arabic" : "regular";
            const other = rtl ? "regular" : "arabic";
            const font = (covers(wanted, line[i]) ? wanted : other) === "regular" ? latinFont : "arabic";
            const last = runs[runs.length - 1];
            if (last && last.font === font && last.rtl === rtl) {
                last.text = rtl ? line[i] + last.text : last.text + line[i];
            } else {
                runs.push({ font, rtl, text: line[i] });
            }
        }
        return runs;
    };

    // Passing a feature makes pdfkit shape the whole run at once, which keeps RTL words in order.
    const runOptions = (run) => (run.rtl ? { features: ["rtla"] } : {});

    const widthOf = (line, dir, font, size) =>
        toRuns(line, dir, font).reduce(
            (sum, run) => sum + doc.font(run.font).fontSize(size).widthOfString(run.text, runOptions(run)),
            0
        );

    const wrap = (text, width, size, font = "regular") => {
        const lines = [];
        for (const paragraph of clean(text).split("\n")) {
            const dir = bidi.getEmbeddingLevels(paragraph).paragraphs[0]?.level === 1 ? "rtl" : "ltr";
            const fits = (candidate) => widthOf(candidate, dir, font, size) <= width;
            let current = "";
            for (let word of paragraph.split(/ +/)) {
                const candidate = current ? `${current} ${word}` : word;
                if (fits(candidate)) {
                    current = candidate;
                    continue;
                }
                if (current) lines.push({ text: current, dir });
                // A single word wider than the column (a long URL) is broken by character.
                while (!fits(word)) {
                    let n = 1;
                    while (n < word.length - 1 && fits(word.slice(0, n + 1))) n++;
                    lines.push({ text: word.slice(0, n), dir });
                    word = word.slice(n);
                }
                current = word;
            }
            lines.push({ text: current, dir });
        }
        return lines;
    };

    const drawLine = ({ text, dir }, x, y, width, size, color, font = "regular") => {
        let cursor = dir === "rtl" ? x + width - widthOf(text, dir, font, size) : x;
        for (const run of toRuns(text, dir, font)) {
            const options = runOptions(run);
            doc.font(run.font).fontSize(size).fillColor(color);
            // Align on the baseline: the two fonts have different ascents.
            doc.text(run.text, cursor, y + size, { ...options, lineBreak: false, baseline: "alphabetic" });
            cursor += doc.widthOfString(run.text, options);
        }
    };

    return { wrap, drawLine };
}

/* ── Document ── */

/**
 * Builds the completed profile as a PDF buffer.
 * @param {{ answers: object, photo?: Buffer, reference: string, submittedAt: string }} data
 */
function buildMentorProfilePdf({ answers, photo, reference, submittedAt }) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: "A4",
            margin: 0,
            bufferPages: true,
            info: { Title: `Mashar Mentor Profile - ${answers.name}`, Author: "Mashar" },
        });
        const chunks = [];
        doc.on("data", (c) => chunks.push(c));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        doc.registerFont("regular", path.join(ASSETS, "Poppins-Regular.ttf"));
        doc.registerFont("semibold", path.join(ASSETS, "Poppins-SemiBold.ttf"));
        doc.registerFont("bold", path.join(ASSETS, "Poppins-Bold.ttf"));
        doc.registerFont("arabic", path.join(ASSETS, "Tajawal-Regular.ttf"));

        const text = createTextEngine(doc);
        let y = 0;

        const newPage = () => {
            doc.addPage();
            y = MARGIN;
        };
        const ensure = (height) => {
            if (y + height > BOTTOM) newPage();
        };

        /* Banner */
        const bannerH = PAGE_W * (312 / 824);
        const titleY = bannerH * 0.36;
        doc.image(path.join(ASSETS, "banner.jpg"), 0, 0, { width: PAGE_W });
        doc.font("bold").fontSize(17).fillColor(NAVY)
            .text("EXECUTIVE & LEADERSHIP\nMENTOR PROFILE", MARGIN, titleY, { lineGap: -2 });
        doc.rect(MARGIN, titleY + 52, 40, 3).fill(ORANGE);
        doc.font("semibold").fontSize(9.5).fillColor(INK)
            .text("Your Experience.\nTheir Growth.\nA Lasting Legacy.", MARGIN, titleY + 63);
        y = bannerH + 12;

        /* Introduction, confidentiality note and photo */
        const photoW = 78;
        const photoH = 101;
        const introW = photo ? CONTENT_W - photoW - 16 : CONTENT_W;
        const introTop = y;
        const intro = text.wrap(
            "This profile was completed for Mashar’s Executive & Leadership Mentor Network. It sets out the applicant’s leadership experience, expertise and mentoring interests to identify meaningful mentoring matches.",
            introW, 8.5
        );
        intro.forEach((l, i) => text.drawLine(l, MARGIN, y + i * 12.5, introW, 8.5, INK));
        y += intro.length * 12.5 + 6;

        const note = text.wrap(
            "This information is confidential and used by Mashar for evaluation, selection, onboarding and matching. Only the approved professional profile will be shared externally, excluding personal contact details and internal information.",
            introW - 20, 7.5
        );
        const noteH = note.length * 11 + 26;
        doc.roundedRect(MARGIN, y, introW, noteH, 5).fill("#F2F4F7");
        doc.font("semibold").fontSize(8).fillColor(NAVY)
            .text("Confidentiality & use of information", MARGIN + 10, y + 7, { lineBreak: false });
        note.forEach((l, i) => text.drawLine(l, MARGIN + 10, y + 19 + i * 11, introW - 20, 7.5, MUTED));
        y += noteH;

        if (photo) {
            const photoX = PAGE_W - MARGIN - photoW;
            doc.save().rect(photoX, introTop, photoW, photoH).clip();
            doc.image(photo, photoX, introTop, { cover: [photoW, photoH], align: "center", valign: "center" });
            doc.restore();
            doc.rect(photoX, introTop, photoW, photoH).lineWidth(0.75).stroke(LINE);
            y = Math.max(y, introTop + photoH);
        }

        /* Answers */
        const SIZE = 8.5;
        const LINE_H = 12.5;
        const PAD = 6;
        const LABEL_H = 14;

        const heading = (title) => {
            ensure(70); // keep a heading with its first answer
            y += 12;
            doc.roundedRect(MARGIN, y, 3, 14, 1.5).fill(ORANGE);
            doc.font("bold").fontSize(11.5).fillColor(NAVY).text(title, MARGIN + 11, y - 1, { lineBreak: false });
            y += 20;
        };

        const row = (fields) => {
            const width = fields[0].half ? (CONTENT_W - GAP) / 2 : CONTENT_W;
            const cells = fields.map((f, i) => ({
                label: f.label,
                x: MARGIN + i * (width + GAP),
                lines: text.wrap(f.value || "Not provided", width - 16, SIZE),
                color: f.value ? INK : "#9AA0AE",
            }));
            let remaining = Math.max(...cells.map((c) => c.lines.length));
            ensure(LABEL_H + PAD * 2 + LINE_H * Math.min(remaining, 4));

            for (const cell of cells) {
                doc.font("semibold").fontSize(8.5).fillColor(NAVY).text(cell.label, cell.x, y, { lineBreak: false });
            }
            y += LABEL_H;

            // A long answer carries on in a new box on the next page.
            let offset = 0;
            while (remaining > 0) {
                const count = Math.min(remaining, Math.floor((BOTTOM - y - PAD * 2) / LINE_H));
                const boxH = count * LINE_H + PAD * 2;
                for (const cell of cells) {
                    doc.rect(cell.x, y, width, boxH).lineWidth(0.6).fillAndStroke(FIELD, LINE);
                    cell.lines.slice(offset, offset + count).forEach((l, i) =>
                        text.drawLine(l, cell.x + 8, y + PAD + i * LINE_H, width - 16, SIZE, cell.color)
                    );
                }
                y += boxH + 7;
                offset += count;
                remaining -= count;
                if (remaining > 0) newPage();
            }
        };

        for (const section of fillSections(answers)) {
            if (section.newPage) {
                newPage();
                doc.font("bold").fontSize(18).fillColor(NAVY)
                    .text("Mentoring & Engagement", MARGIN, y, { lineBreak: false });
                doc.rect(MARGIN, y + 29, 40, 3).fill(ORANGE);
                y += 36;
            }
            heading(section.title);
            for (let i = 0; i < section.fields.length; i++) {
                const field = section.fields[i];
                const next = section.fields[i + 1];
                if (field.half && next?.half) {
                    row([field, next]);
                    i++;
                } else {
                    row([field]);
                }
            }
        }

        /* Declaration: validation guarantees all three were accepted */
        heading("Professional declaration");
        for (const declaration of DECLARATIONS) {
            const lines = text.wrap(declaration, CONTENT_W - 20, 8);
            ensure(lines.length * 12 + 5);
            doc.rect(MARGIN, y + 0.5, 10, 10).fill(NAVY);
            doc.moveTo(MARGIN + 2.5, y + 5.5).lineTo(MARGIN + 4.3, y + 7.8).lineTo(MARGIN + 7.8, y + 3)
                .lineWidth(1.2).stroke("#FFFFFF");
            lines.forEach((l, i) => text.drawLine(l, MARGIN + 20, y + i * 12, CONTENT_W - 20, 8, INK));
            y += lines.length * 12 + 5;
        }

        /* Footer on every page */
        const { count } = doc.bufferedPageRange();
        for (let i = 0; i < count; i++) {
            doc.switchToPage(i);
            doc.moveTo(MARGIN, PAGE_H - 34).lineTo(PAGE_W - MARGIN, PAGE_H - 34).lineWidth(0.5).stroke(LINE);
            doc.font("regular").fontSize(7).fillColor(MUTED)
                .text(`Ref. ${reference}  |  Submitted ${submittedAt}`, MARGIN, PAGE_H - 27, { lineBreak: false });
            const label = `Page ${i + 1} of ${count}`;
            doc.text(label, PAGE_W - MARGIN - doc.widthOfString(label), PAGE_H - 27, { lineBreak: false });
        }
        doc.end();
    });
}

module.exports = { buildMentorProfilePdf };
