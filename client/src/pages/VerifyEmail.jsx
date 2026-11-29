import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("verifying"); // verifying | success | error
    const [message, setMessage] = useState("");
    const [accountStatus, setAccountStatus] = useState("pending");

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setMessage("Verification link is missing a token.");
            return;
        }

        let mounted = true;
        axios
            .get(`/api/auth/verify-email/${encodeURIComponent(token)}`)
            .then((res) => {
                if (!mounted) return;
                setStatus("success");
                setMessage(res.data?.message || "Your email has been verified.");
                setAccountStatus(res.data?.data?.account_status || "pending");
            })
            .catch((err) => {
                if (!mounted) return;
                setStatus("error");
                setMessage(err.response?.data?.message || "Invalid or expired verification link.");
            });

        return () => {
            mounted = false;
        };
    }, [token]);

    return (
        <div className="min-h-screen flex flex-col bg-gray-100">
            <Navbar />
            <div className="flex-1 flex items-center justify-center px-4 py-10">
                <div className="w-full max-w-[620px] bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="h-1.5 bg-[#F39300]" />
                    <div className="bg-[#0F1C80] px-10 py-8">
                        <h1 className="text-white font-spartan font-semibold text-[30px] tracking-wide text-center">
                            Email Verification
                        </h1>
                    </div>
                    <div className="px-10 py-10 text-center">
                        {status === "verifying" && (
                            <p className="font-poppins text-[15px] text-gray-600">
                                Verifying your email address…
                            </p>
                        )}

                        {status === "success" && (
                            <>
                                <div className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center bg-green-50 border-2 border-green-500">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h2 className="font-poppins text-[22px] font-semibold text-[#0F1C80] mb-3">
                                    Email Verified
                                </h2>
                                <p className="font-poppins text-[15px] text-gray-600 leading-relaxed mb-6">
                                    {message}
                                </p>
                                {accountStatus === "approved" ? (
                                    <Link
                                        to="/alumni-login"
                                        className="inline-block bg-[#0F1C80] text-white font-poppins text-[15px] px-8 py-3 rounded-xl hover:bg-[#0a1260] transition"
                                    >
                                        Sign In to Alumni Portal
                                    </Link>
                                ) : (
                                    <Link
                                        to="/"
                                        className="inline-block bg-[#0F1C80] text-white font-poppins text-[15px] px-8 py-3 rounded-xl hover:bg-[#0a1260] transition"
                                    >
                                        Back to Home
                                    </Link>
                                )}
                            </>
                        )}

                        {status === "error" && (
                            <>
                                <div className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center bg-red-50 border-2 border-red-400">
                                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </div>
                                <h2 className="font-poppins text-[22px] font-semibold text-[#0F1C80] mb-3">
                                    Verification Failed
                                </h2>
                                <p className="font-poppins text-[15px] text-gray-600 leading-relaxed mb-6">
                                    {message}
                                </p>
                                <Link
                                    to="/alumni-login"
                                    className="inline-block bg-[#0F1C80] text-white font-poppins text-[15px] px-8 py-3 rounded-xl hover:bg-[#0a1260] transition"
                                >
                                    Go to Alumni Login
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
