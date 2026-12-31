import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { FaCheckCircle, FaSpinner, FaExclamationCircle, FaShieldAlt, FaLock } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { ENDPOINTS } from '../config/api';

// A document PDF is released by the office and downloaded from the holder's own
// SSF account, so this panel only confirms that a record exists.
export default function DocumentVerifier({ context = 'member' }) {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [record, setRecord] = useState(null);
    const [error, setError] = useState('');

    const check = async (event) => {
        event.preventDefault();
        const trimmed = code.trim();
        if (!trimmed) return;
        setError('');
        setRecord(null);
        setLoading(true);
        try {
            const response = await fetch(ENDPOINTS.VERIFY_CERT(trimmed));
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !data.valid) {
                setError(data.message || 'No active document matches this ID. It may be pending, withdrawn or expired.');
                return;
            }
            setRecord(data);
        } catch {
            setError('The verification service is not reachable right now. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const label = context === 'volunteer' ? 'volunteer certificate' : 'membership certificate';

    return (
        <div className="relative mx-auto my-12 w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-xl">
            <div className={`p-8 text-center transition-colors duration-500 ${record ? 'bg-[#176447]' : 'bg-[#12345A]'}`}>
                <FaShieldAlt className="mx-auto mb-4 text-5xl text-yellow-400 drop-shadow-md" />
                <h3 className="text-2xl font-bold tracking-wide text-white">
                    {record ? 'Record Verified' : 'Check a Document'}
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-sm font-medium text-blue-100 opacity-90">
                    {record ? 'This ID exists in the Foundation register.' : 'Enter the ID printed on your certificate or ID card.'}
                </p>
            </div>

            <div className="p-8">
                <form onSubmit={check} className="space-y-5">
                    <div className="relative">
                        <label className="mb-2 ml-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
                            <FaShieldAlt className="text-sm" /> Document ID
                        </label>
                        <input
                            type="text"
                            value={code}
                            onChange={(event) => { setCode(event.target.value); setError(''); }}
                            placeholder="e.g. SSF-VCERT-2026-0001"
                            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-5 py-4 font-mono text-lg tracking-wider text-zinc-800 outline-none transition-all focus:border-[#12345A] focus:ring-4 focus:ring-[#12345A]/10"
                            required
                        />
                        <p className="mt-1 ml-1 text-[10px] text-zinc-400">
                            Printed on the document and included in the email sent by the office.
                        </p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm font-bold text-red-600"
                        >
                            <FaExclamationCircle className="shrink-0" />
                            <span>{error}</span>
                        </motion.div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !code.trim()}
                        className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#12345A] to-[#12345A] py-4 text-lg font-bold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:grayscale"
                    >
                        {loading ? <><FaSpinner className="animate-spin" /> Checking…</> : <><FaCheckCircle /> Check document</>}
                    </button>
                </form>

                {record && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-4">
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                            <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Valid document</p>
                            <dl className="mt-3 space-y-1.5 text-sm">
                                <div className="flex justify-between gap-4"><dt className="text-zinc-500">Name</dt><dd className="font-bold text-[#12345A]">{record.fullName}</dd></div>
                                <div className="flex justify-between gap-4"><dt className="text-zinc-500">Type</dt><dd className="font-bold text-[#12345A]">{record.certificateType || 'Official document'}</dd></div>
                                {(record.memberId || record.volunteerId) && (
                                    <div className="flex justify-between gap-4"><dt className="text-zinc-500">Official ID</dt><dd className="font-mono text-xs font-bold text-[#12345A]">{record.memberId || record.volunteerId}</dd></div>
                                )}
                                <div className="flex justify-between gap-4"><dt className="text-zinc-500">Document ID</dt><dd className="font-mono text-xs font-bold text-[#12345A]">{record.certId}</dd></div>
                            </dl>
                        </div>
                        <div className="flex items-start gap-3 rounded-xl border border-[#D8E1EA] bg-[#F4F7FA] p-4">
                            <FaLock className="mt-1 shrink-0 text-[#12345A]" />
                            <div className="text-xs leading-relaxed text-zinc-600">
                                <p className="font-black text-[#12345A]">PDF is not downloaded from this page</p>
                                <p className="mt-1">
                                    The {label} PDF is released by the SSF office and stands in the holder's own SSF account.
                                    Sign in to download or print it.
                                </p>
                                <Link to="/UserPortal" className="mt-2 inline-block font-black text-[#176447] underline">Open my SSF account →</Link>
                            </div>
                        </div>
                    </motion.div>
                )}

                {!record && (
                    <div className="mt-8 space-y-3 border-t border-zinc-100 pt-6 text-center">
                        <p className="text-sm font-bold text-zinc-600">Where do I find my ID?</p>
                        <ul className="space-y-2 rounded-lg bg-zinc-50 p-4 text-left text-xs text-zinc-500">
                            <li className="flex gap-2">
                                <span className="font-bold text-[#12345A]">1. Email:</span>
                                <span>The ID is sent by the office when the document is issued.</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold text-[#12345A]">2. Your account:</span>
                                <span>Sign in to your SSF account to see every document issued to you.</span>
                            </li>
                            <li className="flex gap-2">
                                <span className="font-bold text-[#12345A]">3. Not received:</span>
                                <span>Ask the office — a document is created only after the Foundation approves or issues it.</span>
                            </li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
