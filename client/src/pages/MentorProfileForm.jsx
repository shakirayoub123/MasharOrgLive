import React, { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import SEO from "../components/SEO";

const DRAFT_KEY = "mashar-mentor-draft-v1";
const SEND_TO = "elise@mashar.org";
/* Paste the Google Apps Script web-app URL here (see Mashar_Save_To_Drive.gs). */
const SAVE_URL = "";

const INITIAL_FORM = {
    name: "",
    role: "",
    location: "",
    linkedin: "",
    email: "",
    phone: "",
    overview: "",
    lead: "",
    sectors: "",
    selected: "",
    region: "",
    qual: "",
    mentexp: "",
    training: "",
    approach: "",
    motivation: "",
    topics: "",
    fit: "",
    languages: "",
    delivery: "",
    availability: "",
    capacity: "",
    conflicts: "",
};

const BANNER_SRC =
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwQDAwQEBAQFBQQFBwsHBwYGBw4KCggLEA4RERAOEA8SFBoWEhMYEw8QFh8XGBsbHR0dERYgIh8cIhocHRz/2wBDAQUFBQcGBw0HBw0cEhASHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBz/wAARCAE4AzgDASIAAhEBAxEB/8QAHAABAAEFAQEAAAAAAAAAAAAAAAUCAwQGBwEI/8QAUhAAAQMDAgIGBgUGCwYGAQUAAQACAwQFERIhBjEHEyJBUWEUMnGBobEjUnKRwRVCYrKz0RYkMzRzgpKiwuHwCCUmQ1NjNTZEdHXxoxdUZGWD/8QAGgEBAAMBAQEAAAAAAAAAAAAAAAECAwQFBv/EADMRAQEAAgICAQMDAgQEBwAAAAABAhEDIRIxBCJBURMyYXGBFCNCwTOx4fAFQ1JykaHx/9oADAMBAAIRAxEAPwD7+REQEREBERAREQEREBERAREQEXzd0udJXSDwP/tAcF0trop6ngWtomtuDOoL4yTMRJIHgdl8bC1/PBbnO24kOgLpf6QOmDiniWuu/C0Vg4IoB1VB10b/AEmolLtsuJ0nS0HVpGA5wGTgoPoFERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQFRpPgq0QW9J8F4WnwV1eFTtCyWHwVJYfBX14VMqGKY3eCodE7wWYqSrTJGmCYXfVVt0LvqrPKocrzOosRxgd9VWZYnsjcQ3cAkKTcFjVTiymmcMZDCRn2LSZ1XTFlhcHEadsqwYneCkXgknOM96skK+Od0rcWFod4LzqyO5ZRavMeSvMlfFjaD4I5u3JZGnmqHhTs0+YrtA702v7P/ADZPmVh2anIt9GMY+iZ8gpq6NzV1v9I/5lYdqZihox/22fILz/u6Z6fSMDCK24E8y+P9kxXXA7r2IZrbh9tn7Niuubuu3jv0xz5Ttj4KYV0tXmlabV0thq8I8ld0phTtGlrTlUluFeLVSQplRpb0qktV0heYTadLWnCFoKuELzCnaNLQbuharpC80qdnioa3C9wqgF7hRs8VGleY2Vekr0NTZpQGhegZ8FXpTSmzSkN3VwNwgaqgFW1OnrWr3Tgr1qrAVLe0xybpGbqZxD4Yph8QuR1UQzQ/+4b8iuydITc0/EP2qYfBq5JUsy+h/p2/quXHz/udHF6rdOAY8cT0PkX/AKpXcmtyFxTgJv8AxNQ/1/1Cu2tGAtvj/tZ8v7nmleaQq0wt9s9LeleaSrq80qdi2Wrwt2VzHkvC1Ni2G7ckwPBXcd68Ld9k8hbAVJburmN14QnkhaIRV4RT5JSdJxtYqushoTcGU1wmJEdHWtdTTvI56Y5A1zvcCp9ahVXThzirPD/ENvhZUzOIFsu8LT1xG+Y85ZLtvlhOO/BBAwXdH1fZZZJ+EeJa22Aja3V+a6hJ7sMe4SRjyjka39FeW62+oueHj6+8NNibxhwrVRxE6X3Oxaq+lHm6MNEzM/YcB9ZbXw9xXY+LaV9VYrvRXKBjtL3UszX6HfVcActPkcFBMIiICIiArZqIRUNpzLGKhzDIItQ1FoIBOOeMkDPmFyC1/wC0lwlXdMd16LqllVQ32jmEFPUTNHo9W/qmyFjXA7Pw47Eb6djnZcI4Wq+N5f8AbBvnFXEM81Dw7Z319BWzVZ6qjpba2JhpgHuw3MkkjH+JwSg+2kWHartQXy309xtlZT1tBUN1RVFPIHxyDOMtcNiNlpnEHSO59dVWLg+livV/g1NqJHSaKG2kDnUzDIBHPq25efBo7QDaeIuJrRwnbjcL1cIKKl1BjXSneR55MY0bvce5rQSe4LllX0pcYcW14t/BHDgpwHES1d2aS+EDkXwhwEWcjaR4kwc9URusXhjguo4zu35cqbrUXFu7XcRPb1bpQQA6K3R7inpyMgzAmR/c47PXaLZbKOzUUVFQU0VNSRZ0RRNwBk5J9pJJJ7ycoOQv6F+KOLIS7jXpK4gkErg40FklZRwRt/6ZexgMg/SLWk+S6bwxwpR8KUjqajqrpUh+C6S43GereSO8GV7tPP8ANwFOIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiIiqUQoiXhVJVRXishQVSVWVQVKFshYdxkENHM4gkacbeeyzio28NJoJB5j5hXx9q1kk6wHY9YAq2QrjW4Y0eQ+SpcrY3os7WSF5hVkLzyV9qKFQ8K7pyqH7KZTT58ubP4xWbfnv+ZWJbY/4nRbf8tnyUncG5lqj36n/MrFtrcUtJ5Rt+S5L7bx3yIfx64Z+uz9m1Xi3dURj+O1x/Tb+zarxC6sL1HPZ2tkKnSruFTjdaSi1oOULVdOFSVO0LRaULVcHgmAE8kaWtKpLVeVJCnyQtYVOFdOEwFPkLWF7pVenyQBT5GlohAFcLV4AnkKcL0DZVYXuNk8jSjCBqr0r0N8lFyFICqbsvdKqDVFqdACqAOV6AgVU6cu6QB/F+If6WnH91i5PO3MtD/Tj9Vy65x83NJxAf8AvwD+4xcombmooR/3v8Llyc1+ptxem7cBsxxNR+x/6pXaWjK4/wACsxxJSex/6pXYmjAC24P2qcn7nmlMK4AmFttRb0r3CqITCjezSnAXhCrwvMZKlGlsjdeYVwjC8wgtYTCuFqaVO06WS3KK5p8ETaNJ272W3cQUL6G60NPW0byHGGojD25ByDg8iDuDzC0uo4O4p4cbLLwdxH10OdTbTxBrqYB4tZUA9dHn9IyAdzQuhIvOdTldT0y1HC0jIeOODL7ZWkdq4UMJudB7eshBe0fbjaoO4cU9BHHlWbkeKeGY7w9ukXGkujaKuZ5daxzJB7CceIXcFEXfh203WnnFZSwgyDtTtaGyDzD+YQcwoHX6hhbHwb0q2XiFgP0dHxAYql7h9UVFO5j/AHubIVOP4743s0Jde+jWrqtHrS8PXGCrb7dEphk9wa72rg3RZwFL0p3npMoLjxvV1FLw9xBNbaKB9Fb6pno7QC0vbLA7OckZGPVXS6foR4y4ZlM/CPHUdrliZ9HAKR3oMpH5ktI57mAH68PUlvg5BsY6fuHKcH8qWTjO1OHNtVw1Wux74o3j4rx3+0f0ds2NxvGr6o4euJd93UZVm2cU9MVspzDfej6yXaoYcCqsl7ETJPPq52At/tFZD+OulCQ6aboljafrVfElOxv9xjz8EHAeJKDo8rulaTpP4esPSBeb2Zoaz8k03D9XDT1NZE3TFKXyxNLAM9rGc74G5Bn+JeC+MemfgWbh+88F3aNlbWflCeoqqiC1skmxjtAvqJXBrcNaDG3Aa3vaCurGXpyu7wGU3AfD8B5l8tVcZW+4CJp+8LDl6FOK+Ip+t4u6WL/XxEfzK008dsph/VZqc72Pc4eIKDWqSyGyWe2cH3zizq4LZDHBFwdwOyTrnRgYayafJm0nveTC3c6itgvVngoLTQ22vu3C3A3CdN2m2Co0uFSOf07myxtxkkmNupriO05wJC2jhvoQ4R4YonUlNDXSRPcXyMdWSRRSOPMuhiLIiT46FP2no44PsUxntvC1lpKhxyZoqKNshPm7GT96DQ3dJ9I6Eih6UOCXhmw6q2vmaPLDKpYr+mGooma38YdH9W0bfxiSe2gn2uMuF20DAwEQc7sHSHdr9SuqKOz2a7RN5mw3+KrH3vZEB7ysZnTtwrTVUtHeTWWeriyHR1EbZ2gjmDJTukYD5Eg+S2K69GfB96q/Tavhy2m4d1bFCIqhvslZh4PmCvm7jiThaw8Z19DwhxO+t4mtr+uuUVcHPdTQRty5hrCwiYt1NHUzmU9vALDggOY3Hpc4ks3TRbONeOeI7x/Ab0yeopKO01rDTmJoxFCYmSAEtDmOkD/pCRp0d5+/bPdaW+2qiulC90lFWwsnhe+NzC5jhkEtcAQcHkQCuV9FjOEuOaF1dJwzZaTiClMUlRLQwRsZUA56qojcwnUx2l2k5OC1wBcAHHsKAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIhQUlERB4V4vSV4VZClUkKolUkqUKCFF3yQNoizG73AD5qUJUTe2a4YRnH0mfgVfH2jL0yqdxdE3J5AKshUwFmloa7OWh3uwrhTH0VbLVTpVxec1eK6WyMK28K+QrTwpQ4FWgl9Uf0n/ADKs0Lf4rS/Yb8gsqu/9V7XfirNvH8XpR+g35Bc33bR3ePetr/6Rv7NqvYVmLatuA/7rf2bFkYXTj6jG+1BC8LVcwmkKyFrC80q6WrwDKnZpa07oQrmO5eEYTZpaIXmFcwqQAc47tlO0ai2WrzCulqp0qdo0oIXmFXp3TSp2aU4yvNKr0r3CbFvSvcKvCFqbFGMr3CqAVQaotTpQGqoNVWlVaVGx4BsvNKrxsmCo2OY8ctBoeIfH0uAf/jjXLJGgVFDnn1v+Fy6pxz/Mr/j/APeQ/smLl84BqKHylP6pXLy/ubcfpu/Aw/4jpfsv/VK7C0bBcg4CGeJKYH6j/wBUrsTWrbhv0qZ+3gavdKqwmFptXSnSmlVgLwoaUaV4W4VaEJs8VvGV5oVzSmCpNLeNl4Qrh2VOMqTSjGEVWOaJtGmyoii+JOIKLhTh+6X25Pcy32ymkqp3NbqIYxpccDvOAuB0IbizpHsXB9fQ2yrfV1d6r2l9NbLdTPqamVgOC/QwHSwHYvdhudsridw4V4vuPSPeb5e+jD+GfD1xfG+hivFfSxy2ljWBpjZTukfEQSC7V2HHPazgLYm8GcSdJ18s3SXa69/A9zdbRBSuY5le+ro5HCVrKmFzQxu5zhjyRn1tttsFp6XKXZnFPB9cByM1jqICfbpqXIMei4XtU4je7odt9HKw5YXx0ALD4gscSPctut18dQztpr9VWq21NQWx0dA2r1vIH6Tg0ucfADbHMqAip+lh4xLceCoj9ZlDVP8AgZgr9bwnxbfrXU26+cR2SajqozHNFTWLGQfDrZ5Gn3tI8kG+otd4XqKC20VFw7FNXek26mbC0XEO6+ZjAG9ZrO0ndlzSdzvjK2JAREQEREBERAXHeM/9m7griLhzjGitVtjtF74laZJrvEXvmE3Wtma7LiSG9axri0YBxhdiRBz7oX6OP/0w6OOHOHaqWKrulvp5Gz1bRzklldLI1hwCGa3HA22A2XQURAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBeFeqlAREKmIqleFeqk81IFUFVFUlShSVD3d5fLDDyBa5+fYCpgqEuzgK6AE4+if8itMfaMvTKpBhzR/2WfJZZWHRSNkZFINg9gaB37BZnNRCqSFThVrwKwoKpcFWeapdyUorglYMek/1vxVqhafR6X7DPkFfrm9mp/r/irVAPoKT7Dfkue+13dY/wCeXD+lb+zYryswj+O3L+mb+zYshdGN6iile4VQGUKnaFBVKuFUqRSqSrmMrwjZTsULGo3dYyU+Er2/cSFlqPszD6LM8uB11M7hgch1jk2aZZBQhVkJhTtC1hMYVaYyp2LedkB2V3TheEJtC1uqt1cwhCbSt4VQQhetCbBVIvQq7DCYVWEwoS5dx0MUV9PjXQ/sWLl8w/jND/SH9UrqvHoAtt686+L9kxcsm/ndAP8AuO/VK5+X2vx+m88A/wDmSn+w/wDVXYW8guP8Aj/iSnP6D/kuxNWvD+1GXt7heYVYC9Wm1VvCK4ibFtFUnNNjxU4VzC8I5Js0tkbKgBX3BWyN1OxQUVeMom0abAuedL3FUditFpsxoKOtn4sr2WSKO4HFK3rWOLnS43c3Q12GjBcSG5Gcjoa5/wBN9LbJuirimpuvD8V+gt9FLWsoH6gXyRtLmlrm9prgRnU0hw7lxNmuWPoNunB9LDS8K9JPElpoo2hraB7YaykiA/NjbUNe9jB3N1nHitjpuGukSmGl3H1rqR41HD3a/uVDR8Fp/BPRfeW2C2XLh/pm4mqaSqhbKx5dT19LICM/RmeN7wzuGXl3icreYbBx3AA3+GttnaPzqixZcfeydo+CDS+jzpJq+kq78S2qwceWisreGqkUtez+DssWlxLgC0uqcOGY3jI+r7M9FdY+I5m4k4qdEfGloImn+/rUBw/0e3bhqruVVbbhw3RT3SXr62Si4f6l9TJv2nkTnUdzz8T4qdm4e4hqmaZOMKqmJ/OoaGnafd1rZAgqpbHBYX/lW63m43OphBjZUVr2ARh5Aw2OJjGZJwM6dXdndRfS9xVfOCuCKq+cPUcFfcqaena2glY5xqg+ZjHMaQRpdhxIO/Lks6msNntlyt8NwuFZdLxK4ywG4TmV2WDJkETQI2Y5amsbuQM5Iz7x1aqi7U9oEN7orUyjr4ayR1XT9aJhGdQYPpGad8HO/Lkg0jjPpoMVs4CqeEjS1TOKqyhBqKiNz201LUvDGvLWuHbJdsCRnQ/6pXWbjXwWq31VdVP0U1LE6aR2M4a0ZO3fsFxSq6GbZS2eC3WXi2koo2cQx36E1cAqBE2OYzR0sbRKzTG1z3HmfXOMZC37jKCDi+00ttpuIrTBRzVETqxksQqBWQseHOhAEjcB+ktdnV2SRhBa6K+PKrjqz3Q3S3i2X20XKe311Dq1dS5rtUe/fqifG7PLJOFF37pHnoekV/CRr7daah8FNPbxconabqXPcJmRSag0OaGtGnd2Xg4IWVw10aRcD8c32/2esttt4cutNAyostPbxExksQcBOJBJpDiHYd2Nw1veMrA454SpePKavpq/ie1O4Zqp4KkMlhD5qOSIty6CbrAGElo30ktLnc9WwSfTDxlc+BOG6C622Whj626UdDM6tic9jY55mxF+z24LdWrzxjzWC3pHnuHS3ZOF7VcrVV2irtVTX1Do4y+Vj4nxMDQ4PwA7rc7tONPfnbL6S7JT8fWiittHxPbLa+huVJcHvliFRqMMrZWM0iVmMuYN8nbl4rJr+Dayr6R7Lxsb5Rx0dstk9E6kNGT1jJXRvfJ1vW4bgxNx2TtnnzASXSHxHX8L8J19bZ6IXC+uYY7dRH/1FQWktacb4ABccfmtKzeDOKaPjfhOy8R0GRSXWkjqo2uOSwPaDpPmDkHzC13iSz2riniGgmu91sNZw9b4pC+0VdMyUuneBplL3SYGloIA0cnO35YxOjHh6l6NrTW2d/E9rq7TNXTVVtpooRTiijmlc4wN+ldqaHuw3AGM48AA0sdMvEsXEd4t7BZ7hNbuKYbG21wQvZVz0z2xudUNPWOx1YkLjlunDDuF31cGl6JqP02+3k8cW2nvc18bf7fcaelax1BIYWMdE/Mx62J8QaHNyzIcTnljudI576WF0ksUspYNckQwxzsbkDJwM92T7UF5ERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREPJB4V4vSvEBUr0rxSgVKFeFTB4SqSV6V4VaIUlQV4/n0J/7MnyKnTyWsTzuqpjI/GpnWRjHLGklXw/KuSQto+govsO/BSajLYfoKL7DvwUmiVK8wqyqU2aUq28K4VQ8bKYhwmrGY6jPg/8AFUUA+gpB+iz5BV1OTFUex34pQD6Ok+yz8FhfbR26D+e3L+mH7NiyCFYh3rbj/TD9mxZGFvj6ZgCL0BMKdmlOF4qsIgpQhVLwhSaWyFG8PO6yzwSfXkld/wDkcpGU6I3u8ASorhIZ4ZtxPMhx/vFVyv1RMnVSpXgCrwvCr7VsUEIrJeTWiP8A7Rd8QFewp2QRVImzSlCqkTZpSG7INlUvMInTxzgBknAVYGyiOIpnQWqR8bS5+puAO/tA/gpkHVh2MZGceCrb3o0BCNk5L3uQ05hx/wD+G3b/AN/F+yauVzfz23/bd+qV1PpA/wDDbljvuEf7ILltR/P6AfpP/VXPy+18PTfOAP8AzJD/AEb/AJLsLeS4/wBH/wD5ki/o3/JdjAWvF+1XL2AJhVIr7RpSiqwvMKdmlJWjXLpNobdO+F1PIXtJG554OO4eS3ohc/4P4dpLzHUV1W1s3VVE8fVuG2Q8/gVFsk3T3dRFz9MDdREFFk/ZJ/csd3SlcpvUpDE083FgGB7yuoQ2egpv5Gip2fZjC13pEMNLwtVkQxiSQtjadIyMn9yvjJllJIrbccbameHayW4WC21U7tU08DHvOMZJGVIlRHCR/wCGbWMYxTsHwUwqz7rTuSqRsi9IwikTyc0RcbRwGv4N4Y4f6RLhbYrlduBIq+KKe3zWitNLRV0zi/rRocDB1wIb2dOSCDvvjoVHwTxTR4A6Sb1UsHIVVBQuP3shblbjc7ZRXmgnoLhSQVdHUN0SQVEbZI3jwLXAg+9cpoOFIOFbXT0Vfwnd9NM0RuquGq6SOCTGweII5WPYXcy1rHBpOASN0G5fwZ4lcMO43rB5soKYH4sKxKvhdtvp31fEfHl9momY1dfVQUMTf68EcTvvctZZcOG3v0QWPpHnmGwjkbdmA/1pXtZ95WxcO8Ox1N7guc3B8FsbTxnq6i5Ssqa/WeQa5rnhjQM5Osk5xgc0E/wtbrRBTy11soHwGpOl1ROHGaoa0kNc57iXubzLdR5HPepG42eiuwYKyDrNAc0EOLSA7GRkEbHA28gs5EEB/Amw9dJN+TmdbI1zHu1u7bXEFwO+4Ja0nPPSPAKiDgPh2l9HMFsjiNO0tiMb3NLQc5GQeXad/aPiVsSILLqWF5mJjbqmaGPON3NGcAn3n71B/wABOHgwMFtYGB2sASPwDkHPPxA+4eAWxIkmhrZ6P+Gs5FopwdTXgt1DSWkFunB7OC1p2xu1vgFLyWmimp3wSUzHxPgNK4O3LoiMFpPPCzUUWbGu1HAnDtXI+Wotkc0r3ay+R7nO1EAE5JyMgAHx78r1vA9gZFHE23gRxaQxolf2cSNkGN9sPY13tC2FFIg4eD7JTyvlhoGRvfgOLHuGQBgDY8sHGOSl6amio6aGmgYGQQsEbGDk1oGAPuV1EBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAXhPcOa9VB2wEFR5rxenmvEHhXiLwqyHi8K9VKkCqCqiqSpiHi1IHHWeGuX9QrbVp3WANeXctUv6hV8Vcvadtx/i1CNt43KRxsoe2VLZKaJxBAgBYfMkqYPJVnW4t9tvDyVK9K8UoFQ/kVXhUSeqVMHC6luIZ/su/FKBvYpPss/Be1f8hP8AZcqreMtpPYz8Fhfa7tFP/Pbl/Tj9mxZSxqf+d3H+nH7NiyVvj6UERFIJjCL3CCkrwqpUuGykaxxdxfb+GaXq6l5dU1DSIoWesdsZPgPNY3BfEVNUWijo3NMUsbceLSSfFcq6Vp56fi2oNRCXBzGmBzuWnHd78rI4K45lpKSSgdQRySVBDGYyX5O3M8/9eS2z48P05lP3Ryzl5JyXH/S71heEJEHdWzX6+Bn2qpyxdSKbLm/ui8KTV/f/AMlJEYWBBpde6sYGptNFvjfdz1IEKZlvZrTwBMbJgr1Sq8C9PJEQUovcIBuizV+OJCbV1Izl4e7ZrnHZh7m78yN+SmrDJ1tppjvhrdO7XNPls7flha5xuSXBrXMBjp3EBxkGC488s+yeeyz+C5ZJLZpl0h+GuwHPPlzd9nu2VMr3FpOmyr0JhehTtVy3pAOLbcPO4t/Zhcunx+ULf7X/AKq6j0hN/wB2VnncR+ouVz/+IUH/APp8gsOT2th6b/0fH/iWL+if8l2Qclxro7GeJY/KF/4Lsw5Ba8X7UZexML0L1XQ8wmF7jC9wgpI2WjdF1QXG/UpO0dY6Qex2R/hW8u2BXK+jevFNxPdKdxwKgPcPa1/7iVbx8uHP+NX/AO2WWWuXCfnbqjm4JB7iuadLNbiC3UQO73mQjyGw+a6a4h4Ds5yuHdIlb6dxW+MbspmCMe3mVf4k85f7qfLy8OOz+zqHCQxw/QN22hZ+qFNKE4SBFpiaSezHH+zapw81lPu3nqPCi8KKROoiLkaCIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICIiAiIgIiICoPMKtUd42CCo814VSXkuI0r08lMHi8K9VKlDwrxCvCpHi8K9XhUwUSSNjbqc4NHiStMnGIjnIyZP1Fs12/mo+0FrlyGM+0/s2rTBTJn2puKCX7Y+a2HZQNrOLfL/SD5qcVb+6px9QIyi9C8RIrcg7J9iuKiT1T7FKHC6oaqeb7LvkrlAN6QfYVqf+bzD9F3yV6gHapP6n4LBd2an3q7h/T/4GLIVimb/Ga8+M/wDgYslbz0opOwK1BnFtTUVD444IwGkjcklbe4ZBXKaWIRXtw1HaU8yT3rbixmUu2XJlcbHS5bnBDc4qBwcJpGhwPdv3fBZpGNlpPEjTJxlbwHOB0R8nEd5W4QlxkqGucXaZCAT4YCyuOpjfzGkylt/hcXh5KojC8RLVuOrPQXKxzyVlNHLJCMxOPNpJHIpwtwjZ7dbaCtgoom1RYT1p3cCfDKzOMDiwzjvc5o/vBSVpbostA3wYqZd5Yrz1WSvCMr1FdRD0btXEd0aD6tPCPi796lcZUHaHdZxNff0WRN+CniMKnHff9V8p6U9y8QoFqoL1egIgpwiqXmMJscZ6WrvUQVL49FU6lc5sY6k4Bc0ZIPj6/L2rb+j27MrrfTMhpamFsTDFI6Z2QXcxj3A/etO4g4mqKqrr6Bk9G6lfVOPVyNaTnO3PO+y6Lb7j1VRHSl9tZCyb1YnBrgSccvHdZc3FcbMrVuPkmUsjZRyXqIrquV9In/htT/8AI/4CuVznFyoB5SfILqfSG8C2zedxP6rlyuo3uVD4hsnyCx5Pa2Pp0Ho334lb/Qv/AAXZxyC4t0aHPEoz3QP+YXaRyWnH+0vt6hTuUJZuJ6K7vmhE0Uc8Tywsc/GSCR+771f+UJwL1AMIoFL+S+frfcxaOJIqsnDWzOa72OJB+a+gneqV823CMumlIGxefmu34kmUyxvquL5duPjlPs61/Db0GOczRBzAwlpB5O/cuTumfW10tTIcvlcXEnzWK6sq6ljYZZi6NowBjmpSjhAc0/gtPj/H/wAPLtl8nn/xFmnZ+Gj/ABMgYw1sY2GP+W1TRUVYGhsUzRvpc0cv0ApYhee9CelBCL0orJTaIi5FxERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAREQEREBERAVGERB5hUEboiDwtVtzURBaexWnMREFh8WWnZW4DoeBjZ3NEQZA7J7R7OcfuWFdaFk8Otow5m/uRFT7rz01x8GeQVgwnPkiK6iSs9HqqxMR2Yxz8+S2LSERSPDE08xlUGBv1URQMeupZZ6cxwlrHO5kjOygn2Wvb6roXe0EIirYtKs/kq5t5Mh9zyPwXoprwzlHy+rKiKPGLeVVA3ln5k3ulB/FVflC8R821Ix4YKInjEeVBxBdIj2hVe+En8Fn0vEE1RHiQVZmz6rInD4oieJtbnN3mDhBSRxF3/MmfqI9w/FUUvD1xMJbLdJxqcSS0AH3E93sRFaYxXdZkPDlLE9r5dc8jTnVK8u39+ymBED3IishYr6XraKYAZLRrHu/wAsrn1xqGtcWgjKIlENJISVjuOURQLLirbiiILRcqdeERSPRLvzUnbnQTTMhqYmS08hDHseMgtPNEUJbO7o34blOXWun3+q0BXoej/hmnaY/wAl05J3w/Jz7icIitnJJuIxu6mqa1WukgdDDbmsa7noHP4qJuvC0FwMQo6q62xzc6jT1DiHe0OJH3Iiy200w28B3NgzDxXcneUhY7Ht2VxnCN9Zy4lkP26dh/BEUjJp+HOIY5oyOIYThwI1Ubef3rbBRQtcZKyV1ZJnP0nqN9jeX35KIiGFWVccs5dzA2CsekDuYiLSRWvRUuz6oCkoHsqKckeux3wRFpjFLVoAZkd4n5KjWRC7PecoijL0vGI95WO9wG5KIqLMOaowsR0mrJcQG+JRFCGO6qJ2gbn9IoiKEv/Z";

function countWords(s) {
    return s.trim() ? s.trim().split(/\s+/).length : 0;
}

function countTopics(s) {
    return s.split(/[;,\n]+/).filter((x) => x.trim()).length;
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    }[c]));
}

export default function MentorProfileForm() {
    const [form, setForm] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
            if (saved && typeof saved === "object") {
                const merged = { ...INITIAL_FORM };
                Object.keys(INITIAL_FORM).forEach((k) => {
                    if (saved[k] != null) merged[k] = saved[k];
                });
                return merged;
            }
        } catch {
            // ignore storage errors
        }
        return INITIAL_FORM;
    });

    const [decl, setDecl] = useState(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
            if (saved && Array.isArray(saved.d)) {
                return [!!saved.d[0], !!saved.d[1], !!saved.d[2]];
            }
        } catch {
            // ignore
        }
        return [false, false, false];
    });

    const [photoData, setPhotoData] = useState("");
    const [badFields, setBadFields] = useState({});
    const [badDecl, setBadDecl] = useState([false, false, false]);
    const [msg, setMsg] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [previewImgs, setPreviewImgs] = useState([]);
    const [resetArmed, setResetArmed] = useState(false);

    const p1Ref = useRef(null);
    const p2Ref = useRef(null);
    const photoInputRef = useRef(null);
    const msgRef = useRef(null);
    const resetTimerRef = useRef(null);

    useEffect(() => {
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...form, d: decl }));
        } catch {
            // ignore
        }
    }, [form, decl]);

    useEffect(() => {
        return () => {
            if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        };
    }, []);

    const showMsg = (kind, html) => {
        setMsg({ kind, html });
        setTimeout(() => {
            msgRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }, 30);
    };

    const handleField = (id) => (e) => {
        const value = e.target.value;
        setForm((prev) => ({ ...prev, [id]: value }));
        setBadFields((prev) => {
            if (!prev[id]) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const handleDecl = (idx) => (e) => {
        const checked = e.target.checked;
        setDecl((prev) => prev.map((v, i) => (i === idx ? checked : v)));
        setBadDecl((prev) => prev.map((v, i) => (i === idx ? false : v)));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        const im = new Image();
        im.onload = () => {
            const W = 600;
            const H = 776;
            const c = document.createElement("canvas");
            c.width = W;
            c.height = H;
            const x = c.getContext("2d");
            const s = Math.max(W / im.width, H / im.height);
            const w = im.width * s;
            const h = im.height * s;
            x.fillStyle = "#fff";
            x.fillRect(0, 0, W, H);
            x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
            setPhotoData(c.toDataURL("image/jpeg", 0.9));
            URL.revokeObjectURL(url);
        };
        im.onerror = () => {
            URL.revokeObjectURL(url);
            showMsg("err", "That file could not be read as a picture. Choose a JPG or PNG photo.");
        };
        im.src = url;
    };

    const removePhoto = () => {
        setPhotoData("");
        if (photoInputRef.current) photoInputRef.current.value = "";
    };

    const validateForm = () => {
        const nextBad = {};
        const nextBadDecl = [false, false, false];
        const errors = [];

        const req = [
            ["name", "Full name"],
            ["role", "Professional role"],
            ["email", "Email"],
            ["overview", "Professional overview"],
            ["topics", "Primary mentoring topics"],
            ["languages", "Mentoring languages"],
            ["delivery", "Delivery options"],
        ];

        req.forEach(([id, label]) => {
            if (!form[id].trim()) {
                nextBad[id] = true;
                errors.push(`${label} is empty`);
            }
        });

        const em = form.email.trim();
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
            nextBad.email = true;
            errors.push("Email address looks incomplete");
        }

        const n = countWords(form.overview);
        if (n && (n < 60 || n > 80)) {
            nextBad.overview = true;
            errors.push(`Professional overview has ${n} words; it should be 60–80`);
        }

        const t = countTopics(form.topics);
        if (t > 4) {
            nextBad.topics = true;
            errors.push(`Primary mentoring topics has ${t}; choose up to four`);
        }

        if (decl.some((checked) => !checked)) {
            decl.forEach((checked, idx) => {
                if (!checked) nextBadDecl[idx] = true;
            });
            errors.push("Tick all three declarations");
        }

        setBadFields(nextBad);
        setBadDecl(nextBadDecl);

        if (errors.length) {
            showMsg(
                "err",
                `<b>Please fix before continuing:</b><ul>${errors
                    .map((x) => `<li>${escapeHtml(x)}</li>`)
                    .join("")}</ul>`
            );
            setTimeout(() => {
                const firstBad = document.querySelector(".mpf-root .bad");
                if (firstBad) firstBad.scrollIntoView({ block: "center", behavior: "smooth" });
            }, 30);
            return false;
        }
        return true;
    };

    const buildExport = () => {
        const host = document.createElement("div");
        host.className = "mpf-root mpf-exp";
        [p1Ref.current, p2Ref.current].forEach((sheet) => {
            if (!sheet) return;
            const c = sheet.cloneNode(true);
            c.removeAttribute("id");
            c.querySelectorAll("input[type=text],input[type=url],input[type=email],input[type=tel],textarea").forEach((el) => {
                const src = el.id ? document.getElementById(el.id) : null;
                const d = document.createElement("div");
                d.className = "val";
                d.textContent = src ? src.value : el.value || "";
                el.replaceWith(d);
            });
            c.querySelectorAll("input[type=file],#photoRm").forEach((el) => el.remove());
            c.querySelectorAll(".ck input").forEach((inp, k) => {
                if (decl[k]) {
                    inp.checked = true;
                    inp.setAttribute("checked", "");
                } else {
                    inp.checked = false;
                    inp.removeAttribute("checked");
                }
            });
            const cap = c.querySelector("#photoCap");
            if (cap && photoData) cap.remove();
            host.appendChild(c);
        });
        document.body.appendChild(host);
        return host;
    };

    const makePdf = async () => {
        const host = buildExport();
        const pdf = new jsPDF({ unit: "pt", format: "a4" });
        const imgs = [];
        try {
            if (document.fonts && document.fonts.ready) await document.fonts.ready;
            const sheets = host.querySelectorAll(".sheet");
            for (let i = 0; i < sheets.length; i++) {
                const cv = await html2canvas(sheets[i], {
                    scale: 2,
                    backgroundColor: "#FFFFFF",
                    useCORS: true,
                    logging: false,
                });
                const url = cv.toDataURL("image/jpeg", 0.92);
                imgs.push(url);
                const pw = 595.28;
                const ph = 841.89;
                let w = pw;
                let h = (pw * cv.height) / cv.width;
                if (h > ph) {
                    h = ph;
                    w = (ph * cv.width) / cv.height;
                }
                if (i > 0) pdf.addPage();
                pdf.setFillColor(255, 255, 255);
                pdf.rect(0, 0, pw, ph, "F");
                pdf.addImage(url, "JPEG", (pw - w) / 2, 0, w, h);
            }
        } finally {
            host.remove();
        }
        return { blob: pdf.output("blob"), imgs };
    };

    const getFilename = () => {
        const n = form.name
            .trim()
            .replace(/[^\p{L}\p{N} ._-]/gu, "")
            .replace(/\s+/g, " ")
            .slice(0, 60);
        return `Mashar Mentor Profile${n ? ` - ${n}` : ""}.pdf`;
    };

    const blobToBase64 = (blob) =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(",")[1]);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setSubmitting(true);
        const nm = form.name.trim();
        const fileName = getFilename();
        let link = "";
        let saved = false;

        try {
            const r = await makePdf();
            const a = document.createElement("a");
            a.href = URL.createObjectURL(r.blob);
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            saved = true;
            setPreviewImgs(r.imgs);

            if (SAVE_URL) {
                try {
                    const res = await fetch(SAVE_URL, {
                        method: "POST",
                        body: JSON.stringify({
                            name: fileName,
                            pdf: await blobToBase64(r.blob),
                        }),
                    });
                    const j = await res.json();
                    if (j.ok && j.url) link = j.url;
                } catch {
                    link = "";
                }
            }
        } catch {
            saved = false;
        }

        if (!saved) {
            showMsg("err", "The PDF could not be created. Check your connection and try again.");
            setSubmitting(false);
            return;
        }

        const subj = `Mentor Profile - ${nm}`;
        const body = `Dear Mashar team,\n\nPlease find attached my completed Executive & Leadership Mentor Profile (${fileName}), together with my CV and credentials.\n${link ? `\nOnline copy: ${link}\n` : ""}\nBest regards,\n${nm}`;
        showMsg(
            "ok",
            "<b>Your PDF has been saved</b> to your device (check Downloads). Your email is opening: please attach the saved PDF, your CV and credentials, then press Send."
        );
        setTimeout(() => {
            const href = `mailto:${SEND_TO}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
            if (window.__mailHook) {
                window.__mailHook(href);
            } else {
                window.location.href = href;
            }
        }, 900);
        setSubmitting(false);
    };

    const handleReset = () => {
        if (!resetArmed) {
            setResetArmed(true);
            resetTimerRef.current = setTimeout(() => setResetArmed(false), 3500);
            return;
        }
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        setResetArmed(false);
        setForm(INITIAL_FORM);
        setDecl([false, false, false]);
        removePhoto();
        setBadFields({});
        setBadDecl([false, false, false]);
        setMsg(null);
        setPreviewImgs([]);
        try {
            localStorage.removeItem(DRAFT_KEY);
        } catch {
            // ignore
        }
    };

    const wc = countWords(form.overview);
    const wcClass = `count noexp ${wc === 0 ? "" : wc >= 60 && wc <= 80 ? "ok" : "no"}`;

    return (
        <>
            <SEO
                title="Mashar | Executive & Leadership Mentor Profile"
                description="Fillable Executive and Leadership Mentor Profile form for Mashar's mentor network."
                noIndex={true}
            />
            <style>{`
.mpf-root{--navy:#0f1c80;--navy-dark:#222b60;--orange:#f39300;--ink:#1E2230;--muted:#5D6270;--field:#F8F9FD;--line:#DDE0FF;--page:#FFFFFF;--err:#C62828;min-height:100vh;background:linear-gradient(135deg,#EEF1FF 0%,#F9FAFF 45%,#FFFDF8 70%,#FFF4E2 100%);color:var(--ink);font-family:'Poppins',system-ui,sans-serif;font-size:14px;line-height:1.5;color-scheme:light;position:relative;overflow-x:hidden}
.mpf-root *{box-sizing:border-box}
@media (prefers-reduced-motion:reduce){.mpf-root,.mpf-root *{animation:none!important;transition:none!important}}
.mpf-root .wrap{max-width:900px;margin:0 auto;padding:28px 18px 40px;display:flex;flex-direction:column;gap:22px;position:relative;z-index:1}
.mpf-root .sheet{background:var(--page);border-radius:24px;overflow:hidden;border:1px solid #E8EAF6;box-shadow:0 12px 40px rgba(15,28,128,.07)}
.mpf-root .banner{position:relative;container-type:inline-size;background:#fff;border-bottom:3px solid var(--orange)}
.mpf-root .banner img{display:block;width:100%;height:auto}
.mpf-root .bt{position:absolute;left:5.9%;top:33%}
.mpf-root .bt h1{margin:0;font-family:'League Spartan','Sora',sans-serif;font-size:2.95cqw;line-height:1.22;color:var(--navy-dark);font-weight:700;letter-spacing:.2px}
.mpf-root .rule{display:block;width:48px;height:3.5px;border-radius:999px;background:var(--orange);margin:10px 0 12px}
.mpf-root .bt .rule{width:6.7cqw;height:.5cqw;margin:1.3cqw 0 1.6cqw}
.mpf-root .tag{margin:0;font-weight:500;font-size:1.55cqw;line-height:1.38;color:var(--navy)}
.mpf-root .pad{padding:24px 5.9% 34px}
.mpf-root .introrow{display:grid;grid-template-columns:1fr minmax(110px,16%);gap:20px;align-items:start}
.mpf-root .intro{margin:0 0 14px;font-size:13px;line-height:1.65;color:#374151}
.mpf-root .conf{background:linear-gradient(135deg,#F4F6FF 0%,#FFF9EE 100%);border:1px solid #DDE0FF;border-left:4px solid var(--navy);border-radius:14px;padding:12px 16px;font-size:11.5px;line-height:1.5;color:var(--muted)}
.mpf-root .conf b{display:block;color:var(--navy);font-weight:600;font-size:12px;margin-bottom:3px}
.mpf-root .photo{display:block;width:100%;background:var(--field);border:1.5px dashed #C7CEF5;border-radius:14px;color:#6B7280;font-size:12px;font-weight:500;cursor:pointer;overflow:hidden;position:relative;text-align:center;transition:border-color .2s,box-shadow .2s}
.mpf-root .photo:hover,.mpf-root .photo:focus-visible{border-color:var(--orange);outline:2px solid rgba(243,147,0,.22);outline-offset:1px}
.mpf-root .photo::before{content:"";display:block;padding-top:129.33%}
.mpf-root .photo>span{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);padding:0 8px}
.mpf-root .photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mpf-root .photocol{display:flex;flex-direction:column;gap:8px;align-items:center}
.mpf-root h2{display:flex;align-items:center;gap:12px;margin:28px 0 14px;font-family:'League Spartan','Sora',sans-serif;font-size:20px;font-weight:700;color:var(--navy-dark);text-wrap:balance}
.mpf-root h2 i{display:block;width:4px;height:20px;border-radius:999px;background:var(--orange);flex:none}
.mpf-root .t2{margin:8px 0 0;font-family:'League Spartan','Sora',sans-serif;font-size:28px;font-weight:700;color:var(--navy-dark)}
.mpf-root .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px 20px}
.mpf-root .f{display:flex;flex-direction:column;gap:3px;margin-bottom:12px;min-width:0}
.mpf-root .grid2 .f{margin-bottom:0}
.mpf-root .f input,.mpf-root .f textarea,.mpf-root .f .val{margin-top:auto}
.mpf-root .f small{margin-bottom:5px;font-size:11px;line-height:1.45;color:var(--muted)}
.mpf-root .f label{font-weight:600;font-size:12.5px;color:var(--navy-dark)}
.mpf-root input[type=text],.mpf-root input[type=url],.mpf-root input[type=email],.mpf-root input[type=tel],.mpf-root textarea{font:inherit;font-size:13px;color:var(--ink);background:var(--field);border:1px solid var(--line);border-radius:10px;padding:10px 12px;width:100%;resize:vertical;transition:border-color .18s,background .18s,box-shadow .18s}
.mpf-root textarea{min-height:46px}
.mpf-root input:focus,.mpf-root textarea:focus{outline:none;border-color:var(--navy);box-shadow:0 0 0 3px rgba(15,28,128,.12);background:#fff}
.mpf-root .bad{border-color:var(--err)!important;background:#FFF5F5!important}
.mpf-root .count{font-size:11px;color:var(--muted);align-self:flex-end;margin-top:3px;font-weight:500}
.mpf-root .count.ok{color:#2E7D32}.mpf-root .count.no{color:var(--err)}
.mpf-root .decl{display:flex;flex-direction:column;gap:12px;background:#FAFBFD;border:1px solid #EAECF5;border-radius:16px;padding:16px}
.mpf-root .ck{display:flex;gap:11px;align-items:flex-start;font-size:12.5px;line-height:1.5;cursor:pointer;position:relative;color:#2D3342}
.mpf-root .ck input{position:absolute;opacity:0;width:1px;height:1px}
.mpf-root .ck .box{flex:none;width:18px;height:18px;border:1.5px solid #BFC5DF;background:#fff;border-radius:5px;margin-top:2px;position:relative;transition:all .15s}
.mpf-root .ck input:checked+.box{border-color:var(--navy);background:var(--navy)}
.mpf-root .ck input:checked+.box::after{content:"";position:absolute;left:5px;top:1.5px;width:5px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.mpf-root .ck input:focus-visible+.box{outline:2px solid var(--orange);outline-offset:2px}
.mpf-root .ck.bad .box{border-color:var(--err)}
.mpf-root .sub{font-size:12.5px;line-height:1.65;margin:0;color:#4B5563}
.mpf-root .actions{background:#fff;border:1px solid #E8EAF6;border-radius:20px;box-shadow:0 8px 30px rgba(15,28,128,.06);display:flex;flex-direction:column;gap:14px;padding:22px 26px}
.mpf-root .btns{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.mpf-root .btn{font:inherit;font-weight:600;font-size:14px;padding:12px 28px;border-radius:999px;border:1.5px solid var(--navy-dark);background:#fff;color:var(--navy-dark);cursor:pointer;min-height:46px;transition:all .2s}
.mpf-root .btn.primary{background:var(--orange);border-color:var(--orange);color:#fff;box-shadow:0 6px 18px rgba(243,147,0,.28)}
.mpf-root .btn.primary:hover{background:#dc8500;border-color:#dc8500}
.mpf-root .btn.ghost{border-color:#D5D9EB;color:var(--muted);background:#F8F9FD}
.mpf-root .btn.ghost:hover{border-color:var(--navy-dark);color:var(--navy-dark);background:#fff}
.mpf-root .btn:focus-visible{outline:2px solid var(--orange);outline-offset:2px}
.mpf-root .btn[disabled]{opacity:.6;cursor:progress}
.mpf-root .hint{margin:0;font-size:12px;color:var(--muted)}
.mpf-root .link{font:inherit;font-size:12px;font-weight:500;background:none;border:0;color:var(--navy);text-decoration:underline;cursor:pointer;padding:0}
.mpf-root .msg{border-radius:12px;padding:12px 16px;font-size:12.5px;background:#FFF4E0;border:1px solid #FFE4B0;color:#5D3A00}
.mpf-root .msg.err{background:#FDECEA;border-color:#F5B7B1;color:#8E1B1B}.mpf-root .msg.ok{background:#E8F5E9;border-color:#A5D6A7;color:#1B5E20}
.mpf-root .msg ul{margin:4px 0 0;padding-left:18px}
.mpf-root #prevImgs{display:flex;flex-direction:column;gap:14px;margin-top:8px}
.mpf-root #prevImgs img{width:100%;height:auto;border-radius:12px;border:1px solid #E5E7EB;box-shadow:0 4px 14px rgba(15,28,128,.12)}
@media (max-width:640px){
 .mpf-root .wrap{padding:14px 12px 28px}
 .mpf-root .sheet{border-radius:18px}
 .mpf-root .grid2{grid-template-columns:1fr}
 .mpf-root .introrow{grid-template-columns:1fr}
 .mpf-root .photocol{order:-1;align-items:flex-start}.mpf-root .photo{width:128px}
 .mpf-root .pad{padding:18px 16px 24px}
 .mpf-root .actions{padding:18px 16px}
 .mpf-root .ph{display:none}
}
/* export clone: fixed A4-like desktop layout */
.mpf-exp{position:fixed;left:-10000px;top:0;width:794px;background:#fff;min-height:auto}
.mpf-exp .sheet{border-radius:0;box-shadow:none;border:none;width:794px;min-height:1123px}
.mpf-exp .grid2{grid-template-columns:1fr 1fr!important}.mpf-exp .introrow{grid-template-columns:1fr 15.5%!important}
.mpf-exp .photocol{order:0!important;align-items:flex-start!important}.mpf-exp .photo{width:100%!important;border-radius:6px;border-style:solid}.mpf-exp .pad{padding-inline:46px!important}
.mpf-exp .noexp{display:none}
.mpf-exp .photo{height:142px}.mpf-exp .photo::before{display:none}
.mpf-exp .val{font:inherit;font-size:12.5px;color:var(--ink);background:var(--field);border:1px solid var(--line);border-radius:6px;padding:8px 10px;white-space:pre-wrap;word-break:break-word;min-height:34px}
.mpf-exp .decl{border-radius:8px;padding:12px}
            `}</style>

            <div className="mpf-root">
                <div className="wrap" id="wrap">
                    <section className="sheet" id="p1" ref={p1Ref}>
                        <div className="banner">
                            <img
                                src={BANNER_SRC}
                                alt="Mashar coaching, training, consultancy. Business meeting in front of the Kuwait skyline."
                            />
                            <div className="bt">
                                <h1>
                                    EXECUTIVE &amp; LEADERSHIP
                                    <br />
                                    MENTOR PROFILE
                                </h1>
                                <i className="rule" />
                                <p className="tag">
                                    Your Experience.
                                    <br />
                                    Their Growth.
                                    <br />
                                    A Lasting Legacy.
                                </p>
                            </div>
                        </div>

                        <div className="pad">
                            <div className="introrow">
                                <div>
                                    <p className="intro">
                                        Thank you for your interest in joining Mashar’s Executive &amp; Leadership Mentor Network. This form helps us understand your leadership experience, expertise and mentoring interests to identify meaningful mentoring matches.
                                    </p>
                                    <div className="conf">
                                        <b>Confidentiality &amp; use of information</b>
                                        <span>
                                            Your information will remain confidential and be used by Mashar for evaluation, selection, onboarding and matching. Only your approved professional profile will be shared externally, excluding personal contact details and internal information.
                                        </span>
                                    </div>
                                </div>
                                <div className="photocol">
                                    <label
                                        className="photo"
                                        id="photoBox"
                                        htmlFor="photoIn"
                                        tabIndex={0}
                                        role="button"
                                        aria-label="Upload photo"
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                photoInputRef.current?.click();
                                            }
                                        }}
                                    >
                                        <span id="photoCap" hidden={!!photoData}>
                                            Upload photo
                                        </span>
                                        <img
                                            id="photoImg"
                                            alt="Your uploaded photo"
                                            src={photoData || undefined}
                                            hidden={!photoData}
                                        />
                                    </label>
                                    <input
                                        ref={photoInputRef}
                                        type="file"
                                        id="photoIn"
                                        accept="image/*"
                                        hidden
                                        onChange={handlePhotoChange}
                                    />
                                    <button
                                        type="button"
                                        className="link noexp"
                                        id="photoRm"
                                        hidden={!photoData}
                                        onClick={removePhoto}
                                    >
                                        Remove photo
                                    </button>
                                </div>
                            </div>

                            <h2>
                                <i />
                                Professional information
                            </h2>
                            <div className="grid2">
                                <div className="f">
                                    <label htmlFor="name">Full name</label>
                                    <small>Name and preferred professional title</small>
                                    <input
                                        id="name"
                                        type="text"
                                        autoComplete="name"
                                        className={badFields.name ? "bad" : ""}
                                        value={form.name}
                                        onChange={handleField("name")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="role">Professional role</label>
                                    <small>Current or most recent role and organization</small>
                                    <input
                                        id="role"
                                        type="text"
                                        autoComplete="organization-title"
                                        className={badFields.role ? "bad" : ""}
                                        value={form.role}
                                        onChange={handleField("role")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="location">Location</label>
                                    <small>City and country</small>
                                    <input
                                        id="location"
                                        type="text"
                                        className={badFields.location ? "bad" : ""}
                                        value={form.location}
                                        onChange={handleField("location")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="linkedin">LinkedIn profile</label>
                                    <small className="ph">&nbsp;</small>
                                    <input
                                        id="linkedin"
                                        type="url"
                                        inputMode="url"
                                        className={badFields.linkedin ? "bad" : ""}
                                        value={form.linkedin}
                                        onChange={handleField("linkedin")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="email">Email (internal use)</label>
                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        className={badFields.email ? "bad" : ""}
                                        value={form.email}
                                        onChange={handleField("email")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="phone">Mobile (internal use)</label>
                                    <input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        className={badFields.phone ? "bad" : ""}
                                        value={form.phone}
                                        onChange={handleField("phone")}
                                    />
                                </div>
                            </div>

                            <h2>
                                <i />
                                Professional overview
                            </h2>
                            <div className="f">
                                <label htmlFor="overview">Professional overview</label>
                                <small>
                                    Write 60–80 words describing your leadership background, responsibilities, and the experience you bring to mentoring. Include only verified credentials and claims.
                                </small>
                                <textarea
                                    id="overview"
                                    rows={5}
                                    className={badFields.overview ? "bad" : ""}
                                    value={form.overview}
                                    onChange={handleField("overview")}
                                />
                                <span className={wcClass} id="wc">
                                    {wc} words (target 60–80)
                                </span>
                            </div>
                            <div className="grid2">
                                <div className="f">
                                    <label htmlFor="lead">Leadership experience</label>
                                    <small>Years at senior level and scope of responsibility</small>
                                    <textarea
                                        id="lead"
                                        rows={3}
                                        value={form.lead}
                                        onChange={handleField("lead")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="sectors">Sectors and functions</label>
                                    <small>Up to three sectors and three functional areas</small>
                                    <textarea
                                        id="sectors"
                                        rows={3}
                                        value={form.sectors}
                                        onChange={handleField("sectors")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="selected">Selected experience</label>
                                    <small>Two relevant roles, achievements or leadership transitions</small>
                                    <textarea
                                        id="selected"
                                        rows={3}
                                        value={form.selected}
                                        onChange={handleField("selected")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="region">Regional experience</label>
                                    <small>Kuwait, other GCC markets and international experience</small>
                                    <textarea
                                        id="region"
                                        rows={3}
                                        value={form.region}
                                        onChange={handleField("region")}
                                    />
                                </div>
                            </div>
                            <div className="f">
                                <label htmlFor="qual">Professional qualifications</label>
                                <small>Relevant qualifications, certifications and professional affiliations.</small>
                                <textarea
                                    id="qual"
                                    rows={2}
                                    value={form.qual}
                                    onChange={handleField("qual")}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="sheet" id="p2" ref={p2Ref}>
                        <div className="pad">
                            <h1 className="t2">Mentoring &amp; Engagement</h1>
                            <i className="rule" />
                            <h2>
                                <i />
                                Mentoring experience &amp; approach
                            </h2>
                            <div className="grid2">
                                <div className="f">
                                    <label htmlFor="mentexp">Previous mentoring experience</label>
                                    <small>Formal or informal mentoring experience.</small>
                                    <textarea
                                        id="mentexp"
                                        rows={3}
                                        value={form.mentexp}
                                        onChange={handleField("mentexp")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="training">Mentoring or coaching training</label>
                                    <small>Relevant training or accreditation, if applicable.</small>
                                    <textarea
                                        id="training"
                                        rows={3}
                                        value={form.training}
                                        onChange={handleField("training")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="approach">Mentoring approach</label>
                                    <small>How do you support reflection, learning and independent judgment?</small>
                                    <textarea
                                        id="approach"
                                        rows={3}
                                        value={form.approach}
                                        onChange={handleField("approach")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="motivation">Motivation (internal)</label>
                                    <small>Why would you like to join Mashar’s mentor network?</small>
                                    <textarea
                                        id="motivation"
                                        rows={3}
                                        value={form.motivation}
                                        onChange={handleField("motivation")}
                                    />
                                </div>
                            </div>

                            <h2>
                                <i />
                                Mentoring focus and participant fit
                            </h2>
                            <div className="f">
                                <label htmlFor="topics">Primary mentoring topics</label>
                                <small>
                                    Choose up to four topics from the examples below or add your own. Examples: executive transition; succession readiness; strategic judgment; stakeholder relationships; leading transformation; knowledge transfer; women in leadership; family-business succession.
                                </small>
                                <textarea
                                    id="topics"
                                    rows={2}
                                    className={badFields.topics ? "bad" : ""}
                                    value={form.topics}
                                    onChange={handleField("topics")}
                                />
                            </div>
                            <div className="f">
                                <label htmlFor="fit">Best suited participants</label>
                                <small>Role level, responsibilities and development needs you can support</small>
                                <textarea
                                    id="fit"
                                    rows={2}
                                    value={form.fit}
                                    onChange={handleField("fit")}
                                />
                            </div>

                            <h2>
                                <i />
                                Languages and delivery
                            </h2>
                            <div className="grid2">
                                <div className="f">
                                    <label htmlFor="languages">Mentoring languages</label>
                                    <small>Languages and professional working proficiency</small>
                                    <textarea
                                        id="languages"
                                        rows={2}
                                        className={badFields.languages ? "bad" : ""}
                                        value={form.languages}
                                        onChange={handleField("languages")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="delivery">Delivery options</label>
                                    <small>Online, in person or hybrid; locations served</small>
                                    <textarea
                                        id="delivery"
                                        rows={2}
                                        className={badFields.delivery ? "bad" : ""}
                                        value={form.delivery}
                                        onChange={handleField("delivery")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="availability">Indicative availability (internal)</label>
                                    <small>Earliest start and broad availability; subject to assignment confirmation</small>
                                    <textarea
                                        id="availability"
                                        rows={2}
                                        value={form.availability}
                                        onChange={handleField("availability")}
                                    />
                                </div>
                                <div className="f">
                                    <label htmlFor="capacity">Capacity (internal)</label>
                                    <small>Number of participants you can support</small>
                                    <input
                                        id="capacity"
                                        type="text"
                                        value={form.capacity}
                                        onChange={handleField("capacity")}
                                    />
                                </div>
                            </div>
                            <div className="f">
                                <label htmlFor="conflicts">Potential conflicts of interest (internal)</label>
                                <small>Disclose relevant conflicts, if any.</small>
                                <textarea
                                    id="conflicts"
                                    rows={2}
                                    value={form.conflicts}
                                    onChange={handleField("conflicts")}
                                />
                            </div>

                            <h2>
                                <i />
                                Professional declaration
                            </h2>
                            <div className="decl">
                                {[
                                    "I confirm that the information provided is accurate and complete to the best of my knowledge.",
                                    "I am willing to participate in selection and onboarding and adhere to Mashar’s professional and ethical standards, including confidentiality and appropriate professional boundaries.",
                                    "I understand that inclusion and assignments are subject to evaluation, approval and suitability of match.",
                                ].map((text, idx) => (
                                    <label key={idx} className={`ck ${badDecl[idx] ? "bad" : ""}`}>
                                        <input
                                            type="checkbox"
                                            id={`d${idx}`}
                                            checked={decl[idx]}
                                            onChange={handleDecl(idx)}
                                        />
                                        <span className="box" />
                                        <span>{text}</span>
                                    </label>
                                ))}
                            </div>

                            <h2>
                                <i />
                                Submission &amp; next steps
                            </h2>
                            <p className="sub">
                                Please upload your current CV or executive biography, along with any relevant mentoring or coaching credentials (if applicable), before submitting the form. Mashar will contact shortlisted mentors for evaluation and share the final professional profile for approval before external circulation.
                            </p>
                        </div>
                    </section>

                    <section className="actions" id="actions">
                        {msg && (
                            <div
                                ref={msgRef}
                                className={`msg ${msg.kind}`}
                                id="msg"
                                role="status"
                                aria-live="polite"
                                dangerouslySetInnerHTML={{ __html: msg.html }}
                            />
                        )}
                        <div className="btns">
                            <button
                                type="button"
                                className="btn primary"
                                id="btnSubmit"
                                disabled={submitting}
                                onClick={handleSubmit}
                            >
                                {submitting ? "Saving PDF\u2026" : "Submit Application"}
                            </button>
                            <button
                                type="button"
                                className="btn ghost"
                                id="btnReset"
                                onClick={handleReset}
                            >
                                {resetArmed ? "Tap again to clear everything" : "Reset form"}
                            </button>
                        </div>
                        <p className="hint">
                            Submit Application saves your completed form as a PDF and opens an email to Mashar for you to attach it.
                        </p>
                        {previewImgs.length > 0 && (
                            <div id="preview">
                                <p className="hint">
                                    <b>Your completed form.</b> If the PDF did not save, press and hold each page to save it as an image.
                                </p>
                                <div id="prevImgs">
                                    {previewImgs.map((u, i) => (
                                        <img
                                            key={i}
                                            src={u}
                                            alt={`Completed form, page ${i + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
