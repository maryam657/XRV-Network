"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2, Clock, XCircle, Copy, RefreshCw,
  MessageSquare, AlertTriangle, Loader2, ChevronRight,
  Banknote, Smartphone, CreditCard, Building2, ShieldCheck,
  Check, Mail, Bell, Send, ArrowRight, ShieldAlert,
  Hash, User, Calendar
} from "lucide-react";

type OrderStatus =
  | "CREATED"
  | "AWAITING_PAYMENT"
  | "PAYMENT_MARKED"
  | "USDT_LOCKED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED"
  | "DISPUTED";

interface Order {
  id: string;
  orderNumber: string;
  side: "BUY" | "SELL";
  type?: "BUY" | "SELL";
  status: OrderStatus;
  amountUsdt: number;
  amountUsdtMinor: string;
  fiatAmount: number;
  fiatCurrency: string;
  rate: number;
  feeUsdt: number;
  paymentChannel: string;
  senderAccountNumber?: string;
  senderCashNumber?: string;
  senderCardNumber?: string;
  senderCardHolder?: string;
  notificationPhone?: string;
  notificationEmail?: string;
  transferReference?: string;
  notificationSentAt?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  payoutAccount?: {
    channel: string;
    accountTitle: string;
    accountNumber: string;
    bankName?: string;
  };
}

interface PaymentInstructions {
  bankTransfer: {
    bankName: string;
    accountTitle: string;
    accountNumber: string;
    branchName?: string;
    referenceCode: string;
  };
  easypaisa: {
    accountTitle: string;
    accountNumber: string;
    referenceCode: string;
  };
  jazzcash: {
    accountTitle: string;
    accountNumber: string;
    referenceCode: string;
  };
  card: {
    processorName: string;
    merchantTitle: string;
    merchantId: string;
    supportedCards: string;
    referenceCode: string;
  };
}

const BUY_STEPS: { key: OrderStatus; label: string }[] = [
  { key: "CREATED", label: "Order Created" },
  { key: "AWAITING_PAYMENT", label: "Awaiting Payment" },
  { key: "PAYMENT_MARKED", label: "Payment Marked & Notified" },
  { key: "CONFIRMED", label: "Admin Confirmed" },
  { key: "COMPLETED", label: "USDT Credited" },
];

const SELL_STEPS: { key: OrderStatus; label: string }[] = [
  { key: "CREATED", label: "Order Created" },
  { key: "USDT_LOCKED", label: "USDT Locked in Escrow" },
  { key: "PAYMENT_MARKED", label: "Fiat Payout Dispatched" },
  { key: "COMPLETED", label: "Completed & Settled" },
];

function statusIndex(status: OrderStatus, isBuy: boolean) {
  const steps = isBuy ? BUY_STEPS : SELL_STEPS;
  const idx = steps.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

function CountdownTimer({ expiresAt, onExpired }: { expiresAt: string; onExpired: () => void }) {
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setSecs(diff);
      if (diff === 0) onExpired();
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpired]);

  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const pct = Math.min(100, (secs / 900) * 100);

  return (
    <div className="flex items-center gap-2 text-sm">
      <Clock className="w-4 h-4 text-amber-400" />
      <span className={secs < 60 ? "text-red-400 font-mono font-bold" : "text-white/70 font-mono"}>
        {m}:{s.toString().padStart(2, "0")}
      </span>
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-400 transition-all duration-1000"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function CopyBtn({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
      aria-label="Copy to clipboard"
      title="Copy to clipboard"
    >
      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

export default function OrderStatusPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [instructions, setInstructions] = useState<PaymentInstructions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [expired, setExpired] = useState(false);

  // Payment Transfer Submission Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [transferSource, setTransferSource] = useState<"BANK" | "CASH" | "CARD">("BANK");
  const [accountNumber, setAccountNumber] = useState("");
  const [cashNumber, setCashNumber] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvv, setCardCvv] = useState("888");
  const [userMobile, setUserMobile] = useState("");
  const [userGmail, setUserGmail] = useState("");
  const [transferRef, setTransferRef] = useState("");
  const [modalError, setModalError] = useState("");
  const [notificationsDispatched, setNotificationsDispatched] = useState<any | null>(null);

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${id}`, { credentials: "include" });
      if (!res.ok) { setError("Order not found"); return; }
      const data = await res.json();
      setOrder(data.order);
      if (data.paymentInstructions) {
        setInstructions(data.paymentInstructions);
      }

      // Sync initial transfer source based on order paymentChannel
      if (data.order?.paymentChannel) {
        const ch = data.order.paymentChannel;
        if (ch === "BANK_TRANSFER") setTransferSource("BANK");
        else if (ch === "EASYPAISA" || ch === "JAZZCASH") setTransferSource("CASH");
        else if (ch === "DEBIT_CREDIT_CARD") setTransferSource("CARD");
      }
    } catch {
      setError("Failed to load order");
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Load user profile to pre-fill mobile & Gmail
  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 5000);

    const loadUserProfile = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.ok) {
          const json = await res.json();
          if (json.user) {
            if (json.user.email) setUserGmail(json.user.email);
            if (json.user.phone) setUserMobile(json.user.phone);
          }
        }
      } catch (e) {
        // Silent catch
      }
    };
    loadUserProfile();

    return () => clearInterval(interval);
  }, [fetchOrder]);

  const handleOpenPaymentModal = () => {
    setModalError("");
    setShowPaymentModal(true);
  };

  const submitPaymentDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");

    // 1. Mandatory Validations
    const phone = userMobile.trim();
    const email = userGmail.trim();

    if (!phone || phone.length < 8) {
      setModalError("Please enter your Mobile Number to receive SMS transaction alerts (Required).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setModalError("Please enter a valid Gmail / Email address to receive your official payment receipt (Required).");
      return;
    }

    if (transferSource === "BANK") {
      if (!accountNumber.trim() || accountNumber.trim().length < 6) {
        setModalError("Please enter your Bank Account Number or IBAN.");
        return;
      }
    } else if (transferSource === "CASH") {
      if (!cashNumber.trim() || cashNumber.trim().length < 10) {
        setModalError("Please enter your JazzCash or EasyPaisa Cash / Mobile Number (e.g. 03XXXXXXXXX).");
        return;
      }
    } else if (transferSource === "CARD") {
      if (!cardNumber.trim() || cardNumber.replace(/\s+/g, "").length < 12) {
        setModalError("Please enter your Debit / Credit Card number.");
        return;
      }
      if (!cardHolder.trim()) {
        setModalError("Please enter Cardholder Name.");
        return;
      }
    }

    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${id}/mark-paid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          senderAccountNumber: transferSource === "BANK" ? accountNumber.trim() : undefined,
          senderCashNumber: transferSource === "CASH" ? cashNumber.trim() : undefined,
          senderCardNumber: transferSource === "CARD" ? cardNumber.trim() : undefined,
          senderCardHolder: transferSource === "CARD" ? cardHolder.trim() : undefined,
          notificationPhone: phone,
          notificationEmail: email,
          transferReference: transferRef.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to mark payment");
        return;
      }

      setNotificationsDispatched(data.notifications);
      setShowPaymentModal(false);
      setActionMsg("Payment successfully marked! SMS & Gmail receipt notifications dispatched.");
      await fetchOrder();
    } catch (err: any) {
      setModalError(err.message || "Failed to submit payment details");
    } finally {
      setActionLoading(false);
    }
  };

  const cancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    setActionLoading(true); setActionMsg("");
    try {
      const res = await fetch(`/api/orders/${id}/cancel`, { method: "POST", credentials: "include" });
      const data = await res.json();
      if (!res.ok) { setActionMsg(data.error || "Failed"); return; }
      await fetchOrder();
    } finally { setActionLoading(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-16 space-y-3">
        <XCircle className="w-12 h-12 text-red-400 mx-auto" />
        <p className="text-white/60">{error || "Order not found"}</p>
        <Link href="/funds/trade" className="mt-4 inline-block text-amber-400 underline text-xs font-mono">
          Return to Trade Desk
        </Link>
      </div>
    );
  }

  const isBuy = (order.side || order.type) === "BUY";
  const steps = isBuy ? BUY_STEPS : SELL_STEPS;
  const currentIdx = statusIndex(order.status, isBuy);
  const isTerminal = ["COMPLETED", "CANCELLED", "EXPIRED", "DISPUTED"].includes(order.status);
  const isCompleted = order.status === "COMPLETED";
  const isCancelled = order.status === "CANCELLED" || order.status === "EXPIRED";
  const canMarkPaid = isBuy && order.status === "AWAITING_PAYMENT" && !expired;
  const canCancel = !isTerminal && currentIdx < 2;

  const hasPaymentDetailsRecorded = Boolean(
    order.senderAccountNumber ||
    order.senderCashNumber ||
    order.senderCardNumber ||
    order.notificationPhone ||
    order.notificationEmail
  );

  return (
    <div className="space-y-5 pb-24 md:pb-12 pt-4 px-4 sm:px-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-white flex flex-wrap items-center gap-2">
          <span>{isBuy ? "Buy USDT" : "Sell USDT"} Order</span>
          <span className="text-xs text-white/40 font-mono font-normal">#{order.orderNumber}</span>
        </h1>
        <span className={`text-xs px-3 py-1 rounded-full font-bold font-mono ${
          isCompleted ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
          isCancelled ? "bg-red-500/20 text-red-400 border border-red-500/30" :
          "bg-amber-500/20 text-amber-400 border border-amber-500/30"
        }`}>
          {order.status.replace(/_/g, " ")}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7/12): Status, Progress Stepper, Instructions & Live Notification Receipts */}
        <div className="lg:col-span-7 space-y-5">
          {/* Completed Success */}
          {isCompleted && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-6 text-center space-y-2 animate-scaleUp">
              <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
              <p className="text-xl font-bold text-white">
                {isBuy ? `${order.amountUsdt.toFixed(2)} USDT Credited!` : "Payout Completed & USDT Released!"}
              </p>
              <p className="text-white/60 text-xs">
                {isBuy
                  ? "The USDT has been credited to your available wallet balance."
                  : `Your fiat payout of ${order.fiatCurrency} ${order.fiatAmount.toLocaleString()} has been dispatched.`}
              </p>
              <div className="pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-2.5 rounded-xl text-xs transition-colors"
                >
                  Go to Dashboard
                </Link>
              </div>
            </div>
          )}

          {/* Cancelled / Expired */}
          {isCancelled && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-6 text-center space-y-2">
              <XCircle className="w-14 h-14 text-red-400 mx-auto" />
              <p className="text-xl font-bold text-white">Order {order.status === "EXPIRED" ? "Expired" : "Cancelled"}</p>
              <p className="text-white/60 text-xs">
                {isBuy
                  ? "No funds were deducted."
                  : "Your locked USDT has been returned to your available wallet balance."}
              </p>
              <div className="pt-2">
                <Link href="/funds/trade" className="inline-flex items-center justify-center min-h-[44px] bg-amber-400 text-black font-bold px-6 py-2.5 rounded-xl text-xs">
                  Place New Order
                </Link>
              </div>
            </div>
          )}

          {/* Progress Steps */}
          {!isCompleted && !isCancelled && (
            <div className="bg-[#181A20] rounded-3xl p-5 border border-white/5">
              <div className="relative">
                {steps.map((step, i) => (
                  <div key={step.key} className="flex items-start gap-3 mb-4 last:mb-0">
                    <div className="relative flex flex-col items-center">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                        i < currentIdx ? "bg-emerald-500 border-emerald-500 text-white" :
                        i === currentIdx ? "border-amber-400 bg-amber-400/20 text-amber-400 animate-pulse" :
                        "border-white/20 bg-transparent text-white/30"
                      }`}>
                        {i < currentIdx ? <Check className="w-3.5 h-3.5" /> : i + 1}
                      </div>
                      {i < steps.length - 1 && (
                        <div className={`w-0.5 h-6 mt-1 ${i < currentIdx ? "bg-emerald-500" : "bg-white/10"}`} />
                      )}
                    </div>
                    <div className="pt-0.5">
                      <p className={`text-xs font-semibold ${i === currentIdx ? "text-white" : i < currentIdx ? "text-white/70" : "text-white/30"}`}>
                        {step.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LIVE NOTIFICATIONS DISPLAY: Mobile SMS Alert & Gmail Receipt Confirmation */}
          {(notificationsDispatched || hasPaymentDetailsRecorded) && (
            <div className="bg-[#12161F] border border-emerald-500/30 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-emerald-400 animate-bounce" />
                  <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Payment Dispatched & Notifications Sent
                  </h2>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full font-mono font-bold">
                  Verified & Dispatched
                </span>
              </div>

              {/* Mobile SMS Notification Card */}
              <div className="p-3.5 rounded-2xl bg-[#181D26] border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-blue-400" />
                    <span className="text-xs font-bold text-white">Mobile SMS Notification</span>
                  </div>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-md font-mono">
                    Delivered to Mobile
                  </span>
                </div>
                <div className="text-xs text-white/80 font-mono bg-[#0B0E11] p-2.5 rounded-xl border border-white/5">
                  <p className="text-[10px] text-white/40 mb-1">
                    To: <strong className="text-white">{order.notificationPhone || userMobile}</strong>
                  </p>
                  <p className="text-[11px] text-blue-200">
                    &ldquo;XRV Alert: Payment of {order.fiatCurrency} {order.fiatAmount.toLocaleString()} for Order #{order.orderNumber} ({order.amountUsdt.toFixed(2)} USDT) marked. Desk is verifying.&rdquo;
                  </p>
                </div>
              </div>

              {/* Gmail / Email Notification Card */}
              <div className="p-3.5 rounded-2xl bg-[#181D26] border border-white/5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white">Gmail Official Receipt</span>
                  </div>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md font-mono">
                    Delivered to Gmail
                  </span>
                </div>
                <div className="text-xs text-white/80 font-mono bg-[#0B0E11] p-2.5 rounded-xl border border-white/5">
                  <p className="text-[10px] text-white/40 mb-1">
                    To: <strong className="text-white">{order.notificationEmail || userGmail}</strong> | From: <span className="text-amber-400">orders@xrvnetwork.com</span>
                  </p>
                  <p className="text-[11px] text-emerald-300 font-semibold mb-1">
                    Subject: Payment Receipt: Order #{order.orderNumber} ({order.fiatCurrency} {order.fiatAmount.toLocaleString()})
                  </p>
                  <p className="text-[10px] text-white/60">
                    Your official payment voucher is saved. Double-entry escrow release will credit {order.amountUsdt.toFixed(2)} USDT upon admin verification.
                  </p>
                </div>
              </div>

              {/* Audited Payment Sender Info */}
              <div className="p-3 rounded-2xl bg-[#0B0E11] border border-white/5 text-xs font-mono space-y-1 text-white/70">
                <div className="text-[10px] uppercase font-bold text-white/40 pb-1 border-b border-white/5">
                  Audited Sender Payment Info
                </div>
                {order.senderAccountNumber && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Bank Account / IBAN:</span>
                    <span className="text-cyan-300 font-bold">{order.senderAccountNumber}</span>
                  </div>
                )}
                {order.senderCashNumber && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Cash Number:</span>
                    <span className="text-amber-300 font-bold">{order.senderCashNumber}</span>
                  </div>
                )}
                {order.senderCardNumber && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Card Number:</span>
                    <span className="text-purple-300 font-bold">{order.senderCardNumber}</span>
                  </div>
                )}
                {order.transferReference && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Transaction Reference:</span>
                    <span className="text-white">{order.transferReference}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Timer Countdown */}
          {!isTerminal && order.expiresAt && order.status === "AWAITING_PAYMENT" && (
            <div className="bg-[#181A20] rounded-2xl p-4 border border-white/5">
              <p className="text-xs text-white/40 mb-2 font-mono">Payment Window Countdown:</p>
              <CountdownTimer
                expiresAt={order.expiresAt}
                onExpired={() => { setExpired(true); fetchOrder(); }}
              />
            </div>
          )}

          {/* BUY FLOW: Exact Payment Destination Details */}
          {isBuy && order.status === "AWAITING_PAYMENT" && instructions && (
            <div className="bg-amber-400/5 border border-amber-400/20 rounded-3xl p-5 space-y-3.5">
              <div className="flex items-center gap-2 pb-1 border-b border-amber-400/10">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Payment Transfer Instructions
                </h2>
              </div>
              <p className="text-xs text-white/60 leading-relaxed">
                Please transfer exactly <strong className="text-emerald-400 font-mono">{order.fiatCurrency} {order.fiatAmount.toLocaleString()}</strong> to the account below:
              </p>

              {/* Bank Transfer Details */}
              {order.paymentChannel === "BANK_TRANSFER" && (
                <div className="space-y-2 bg-[#0B0E11] p-3.5 rounded-2xl border border-white/5 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Bank:</span>
                    <span className="text-white font-bold text-end">{instructions.bankTransfer.bankName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Account Title:</span>
                    <span className="text-white font-bold text-end">{instructions.bankTransfer.accountTitle}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Account / IBAN:</span>
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="text-amber-300 font-bold break-all">{instructions.bankTransfer.accountNumber}</span>
                      <CopyBtn value={instructions.bankTransfer.accountNumber} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-white/5 gap-2">
                    <span className="text-white/40">Reference Code:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-purple-300 font-bold">{instructions.bankTransfer.referenceCode}</span>
                      <CopyBtn value={instructions.bankTransfer.referenceCode} />
                    </div>
                  </div>
                </div>
              )}

              {/* EasyPaisa Details */}
              {order.paymentChannel === "EASYPAISA" && (
                <div className="space-y-2 bg-[#0B0E11] p-3.5 rounded-2xl border border-white/5 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Provider:</span>
                    <span className="text-emerald-400 font-bold">EasyPaisa Mobile Account</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Account Title:</span>
                    <span className="text-white font-bold">{instructions.easypaisa.accountTitle}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Mobile Number:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-amber-300 font-bold text-sm">{instructions.easypaisa.accountNumber}</span>
                      <CopyBtn value={instructions.easypaisa.accountNumber} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-white/5 gap-2">
                    <span className="text-white/40">Reference Code:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-purple-300 font-bold">{instructions.easypaisa.referenceCode}</span>
                      <CopyBtn value={instructions.easypaisa.referenceCode} />
                    </div>
                  </div>
                </div>
              )}

              {/* JazzCash Details */}
              {order.paymentChannel === "JAZZCASH" && (
                <div className="space-y-2 bg-[#0B0E11] p-3.5 rounded-2xl border border-white/5 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Provider:</span>
                    <span className="text-red-400 font-bold">JazzCash Mobile Account</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Account Title:</span>
                    <span className="text-white font-bold">{instructions.jazzcash.accountTitle}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Mobile Number:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-amber-300 font-bold text-sm">{instructions.jazzcash.accountNumber}</span>
                      <CopyBtn value={instructions.jazzcash.accountNumber} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-white/5 gap-2">
                    <span className="text-white/40">Reference Code:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-purple-300 font-bold">{instructions.jazzcash.referenceCode}</span>
                      <CopyBtn value={instructions.jazzcash.referenceCode} />
                    </div>
                  </div>
                </div>
              )}

              {/* Card Gateway Details */}
              {order.paymentChannel === "DEBIT_CREDIT_CARD" && (
                <div className="space-y-2 bg-[#0B0E11] p-3.5 rounded-2xl border border-white/5 text-xs font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Processor:</span>
                    <span className="text-white font-bold">{instructions.card.processorName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Merchant ID:</span>
                    <span className="text-amber-300 font-bold">{instructions.card.merchantId}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white/40">Cards Accepted:</span>
                    <span className="text-white">{instructions.card.supportedCards}</span>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-amber-400/80">
                ⚠️ After transferring funds, tap <strong>&ldquo;Enter Payment Details & Confirm&rdquo;</strong> to input your transfer account/cash/card number, mobile, and Gmail for instant notification dispatch.
              </p>
            </div>
          )}

          {/* SELL FLOW: Receiving Payout Account Details */}
          {!isBuy && order.payoutAccount && (
            <div className="bg-purple-500/5 border border-purple-500/20 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 pb-1 border-b border-purple-500/10">
                <Smartphone className="w-4 h-4 text-purple-400" />
                <h2 className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                  Your Receiving Payout Details
                </h2>
              </div>
              <p className="text-xs text-white/60 leading-relaxed">
                The platform will transfer <strong className="text-emerald-400 font-mono">{order.fiatCurrency} {order.fiatAmount.toLocaleString()}</strong> to your account:
              </p>

              <div className="space-y-2 bg-[#0B0E11] p-3.5 rounded-2xl border border-white/5 text-xs font-mono">
                <div className="flex justify-between gap-2">
                  <span className="text-white/40">Channel:</span>
                  <span className="text-purple-300 font-bold">{order.payoutAccount.channel}</span>
                </div>
                {order.payoutAccount.bankName && (
                  <div className="flex justify-between gap-2">
                    <span className="text-white/40">Bank / Provider:</span>
                    <span className="text-white font-bold">{order.payoutAccount.bankName}</span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-white/40">Account Title:</span>
                  <span className="text-white font-bold">{order.payoutAccount.accountTitle}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-white/40">Account / Mobile Number:</span>
                  <span className="text-amber-300 font-bold break-all">{order.payoutAccount.accountNumber}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5/12): Order Summary, Actions & Security Notice */}
        <div className="lg:col-span-5 space-y-5">
          {/* Order Summary Card */}
          <div className="bg-[#181A20] rounded-3xl p-5 border border-white/5 space-y-3 text-xs">
            <h2 className="text-xs font-bold text-white/70 uppercase tracking-wider">Order Summary</h2>
            <div className="divide-y divide-white/5 space-y-2">
              <div className="flex justify-between pt-1">
                <span className="text-white/40">Order Type:</span>
                <span className={`font-mono font-bold ${isBuy ? "text-emerald-400" : "text-red-400"}`}>
                  {order.side || order.type} USDT
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-white/40">USDT Amount:</span>
                <span className="text-white font-mono font-bold">${order.amountUsdt.toFixed(2)} USDT</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-white/40">Exchange Rate:</span>
                <span className="text-white font-mono">1 USDT ≈ {order.rate} {order.fiatCurrency}</span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-white/40">Total Fiat:</span>
                <span className="text-emerald-400 font-mono font-black text-sm">
                  {order.fiatCurrency} {order.fiatAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-white/40">Payment Method:</span>
                <span className="text-white font-bold">{order.paymentChannel.replace(/_/g, " ")}</span>
              </div>
            </div>
          </div>

          {/* Action Message Feedback */}
          {actionMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionMsg}</span>
            </div>
          )}

          {/* Action CTA Buttons */}
          {!isTerminal && (
            <div className="space-y-3">
              {canMarkPaid && (
                <button
                  type="button"
                  onClick={handleOpenPaymentModal}
                  disabled={actionLoading}
                  className="w-full min-h-[48px] py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  <Banknote className="w-4 h-4" />
                  I Have Paid — Enter Payment Details
                </button>
              )}

              {order.status === "PAYMENT_MARKED" && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 text-center space-y-1">
                  <RefreshCw className="w-6 h-6 text-blue-400 mx-auto mb-1 animate-spin" />
                  <p className="text-xs font-bold text-blue-300">Awaiting Admin Verification</p>
                  <p className="text-[11px] text-white/40">Auto-refreshing status every 5 seconds...</p>
                </div>
              )}

              {canCancel && (
                <button
                  onClick={cancelOrder}
                  disabled={actionLoading}
                  className="w-full min-h-[44px] py-3 rounded-2xl font-bold text-xs border border-red-500/40 text-red-400 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                  Cancel Order
                </button>
              )}

              <Link
                href="/dashboard/support"
                className="w-full min-h-[44px] py-3 rounded-2xl font-bold text-xs border border-white/10 text-white/60 hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Contact Support Desk
              </Link>
            </div>
          )}

          {/* Testnet Disclaimer */}
          <div className="bg-amber-400/5 border border-amber-400/20 rounded-2xl p-3 text-center">
            <p className="text-[11px] text-amber-400/70 font-mono">
              🧪 MOCK / TESTNET SIMULATION — Zero real money or fiat banking transactions
            </p>
          </div>
        </div>
      </div>

      {/* MANDATORY PAYMENT TRANSFER & NOTIFICATION MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-[#12161F] border border-white/15 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-5 animate-scaleUp">
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto sm:hidden" />

            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  Confirm Payment Transfer
                </h3>
                <p className="text-xs text-white/50 font-mono">
                  Order #{order.orderNumber} • {order.fiatCurrency} {order.fiatAmount.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/5 text-white/60 hover:text-white"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitPaymentDetails} className="space-y-4">
              {/* Payment Source Selection Tabs */}
              <div>
                <label className="text-xs font-semibold text-white/80 block mb-1.5">
                  Select Transfer Source Paid From <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0B0E11] rounded-2xl border border-white/10">
                  <button
                    type="button"
                    onClick={() => setTransferSource("BANK")}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      transferSource === "BANK"
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Bank Acc</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferSource("CASH")}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      transferSource === "CASH"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span>Cash No</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferSource("CARD")}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      transferSource === "CARD"
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 shrink-0" />
                    <span>Card No</span>
                  </button>
                </div>
              </div>

              {/* DYNAMIC TRANSFER INPUTS */}
              {/* 1. Bank Account Transfer */}
              {transferSource === "BANK" && (
                <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-cyan-500/30 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5 mb-1">
                      <Building2 className="w-3.5 h-3.5" />
                      Sender Bank Account Number / IBAN <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="e.g. PK36MEZN0001090012345678 or 010900123456"
                      className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                    <p className="text-[10px] text-white/40 mt-1">Enter the bank account you sent funds from.</p>
                  </div>
                </div>
              )}

              {/* 2. Cash Number Transfer (JazzCash / EasyPaisa) */}
              {transferSource === "CASH" && (
                <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-amber-500/30 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5 mb-1">
                      <Smartphone className="w-3.5 h-3.5" />
                      JazzCash / EasyPaisa Cash Number <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={cashNumber}
                      onChange={(e) => setCashNumber(e.target.value)}
                      placeholder="e.g. 03001234567 or 03459876543"
                      className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white font-mono focus:outline-none focus:border-amber-400"
                    />
                    <p className="text-[10px] text-white/40 mt-1">Enter your 11-digit mobile cash account number.</p>
                  </div>
                </div>
              )}

              {/* 3. Credit / Debit Card Transfer */}
              {transferSource === "CARD" && (
                <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-purple-500/30 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 mb-1">
                      <CreditCard className="w-3.5 h-3.5" />
                      Credit / Debit Card Number <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="e.g. 4242 4242 4242 4242"
                      className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white font-mono focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] text-white/60 block mb-1">Cardholder Name <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Full Name on Card"
                        className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-white/60 block mb-1">Expiry / CVV (Mock)</label>
                      <input
                        type="text"
                        value={`${cardExpiry} • ${cardCvv}`}
                        readOnly
                        className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white/50 font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MANDATORY NOTIFICATION INPUTS (MOBILE & GMAIL) */}
              <div className="p-4 rounded-2xl bg-[#141A24] border border-emerald-500/30 space-y-3.5">
                <div className="flex items-center gap-1.5 pb-1 border-b border-white/5">
                  <Bell className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                    Receipt Notifications (Must Enter)
                  </span>
                </div>

                {/* Mobile Phone for SMS */}
                <div>
                  <label className="text-xs font-semibold text-white flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                      User Mobile Number (For SMS Alert)
                    </span>
                    <span className="text-[10px] text-red-400 font-bold uppercase">Required</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    value={userMobile}
                    onChange={(e) => setUserMobile(e.target.value)}
                    placeholder="e.g. 03001234567 or +923001234567"
                    className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white font-mono focus:outline-none focus:border-blue-400"
                  />
                  <p className="text-[10px] text-white/40 mt-1">
                    📲 An SMS notification receipt will be sent directly to your phone.
                  </p>
                </div>

                {/* Gmail / Email for Official Receipt */}
                <div>
                  <label className="text-xs font-semibold text-white flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-amber-400" />
                      User Gmail / Email Address (For Receipt)
                    </span>
                    <span className="text-[10px] text-red-400 font-bold uppercase">Required</span>
                  </label>
                  <input
                    type="email"
                    inputMode="email"
                    required
                    value={userGmail}
                    onChange={(e) => setUserGmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3.5 py-3 text-sm text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                  <p className="text-[10px] text-white/40 mt-1">
                    📧 An official payment receipt and order confirmation will be dispatched to your Gmail.
                  </p>
                </div>

                {/* Optional TID / Reference Code */}
                <div>
                  <label className="text-xs font-semibold text-white/60 block mb-1">
                    Transaction ID / Reference (Optional)
                  </label>
                  <input
                    type="text"
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="e.g. TID-982144 or Bank Reference"
                    className="w-full bg-[#0B0E11] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              {/* Error Message */}
              {modalError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/5 text-white/70 hover:text-white text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Submit & Send Notifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
