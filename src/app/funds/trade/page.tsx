"use client";

import { useState, useEffect, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  ArrowRightLeft, 
  TrendingUp, 
  Clock, 
  Check, 
  ShieldCheck, 
  Building2, 
  Smartphone, 
  CreditCard,
  AlertCircle,
  Lock,
  ArrowRight,
  RefreshCw,
  Plus,
  CheckCircle2,
  Copy,
  Info,
  UserCheck,
  LogIn,
  Zap,
  Sparkles,
  Shield
} from "lucide-react";

const BUY_PAYMENT_DESTINATIONS: Record<string, {
  name: string;
  title: string;
  number: string;
  bank?: string;
  note: string;
}> = {
  BANK_TRANSFER: {
    name: "Bank Transfer (Interbank IBAN)",
    title: "XRV Network Liquidity Settlement Desk",
    number: "PK36MEZN0001090012345678",
    bank: "Meezan Bank Limited",
    note: "Use your Order Number as the transfer reference/remarks.",
  },
  EASYPAISA: {
    name: "Easypaisa Mobile Account",
    title: "XRV Settlement Desk",
    number: "0345-9876543",
    bank: "Telenor Microfinance Bank / Easypaisa",
    note: "Transfer via Easypaisa App or *786# to this mobile account.",
  },
  JAZZCASH: {
    name: "JazzCash Mobile Account",
    title: "XRV Settlement Desk",
    number: "0300-1234567",
    bank: "Mobilink Microfinance Bank / JazzCash",
    note: "Transfer via JazzCash App or *786# to this mobile account.",
  },
  DEBIT_CREDIT_CARD: {
    name: "Debit / Credit Card (3D Secure)",
    title: "XRV Technologies Gateway",
    number: "Merchant ID: XRV-CARD-MOCK-99201",
    bank: "Visa / Mastercard / UnionPay / PayPak",
    note: "Instant payment authorization via 3D-Secure Mock Gateway.",
  },
};

function TradeDeskContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialAmount = searchParams.get("amount") || "50";
  const initialSide = (searchParams.get("side")?.toUpperCase() === "SELL" ? "SELL" : "BUY") as "BUY" | "SELL";

  const [side, setSide] = useState<"BUY" | "SELL">(initialSide);
  const [amountUsdt, setAmountUsdt] = useState<string>(initialAmount);
  const [fiatCurrency, setFiatCurrency] = useState<string>("PKR");
  const [paymentChannel, setPaymentChannel] = useState<string>("BANK_TRANSFER");
  
  // Current user state
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [demoLoginLoading, setDemoLoginLoading] = useState<boolean>(false);

  // Payout Accounts for SELL side
  const [payoutAccounts, setPayoutAccounts] = useState<any[]>([]);
  const [selectedPayoutId, setSelectedPayoutId] = useState<string>("");
  const [isAddingNewPayout, setIsAddingNewPayout] = useState<boolean>(false);
  const [newPayout, setNewPayout] = useState({
    accountTitle: "",
    accountNumber: "",
    bankName: "JazzCash",
  });

  const [wallet, setWallet] = useState<any>(null);

  // Quote state
  const [quote, setQuote] = useState<any>(null);
  const [timer, setTimer] = useState<number>(60);
  const [quoteLoading, setQuoteLoading] = useState<boolean>(false);
  const [orderLoading, setOrderLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  // Live official bank/wallet receiving details loaded from Admin Panel
  const [buyDestinations, setBuyDestinations] = useState(BUY_PAYMENT_DESTINATIONS);

  useEffect(() => {
    fetch("/api/settings/payment-details")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.destinations) {
          setBuyDestinations(data.destinations);
        }
      })
      .catch(() => {});
  }, []);

  // Sell confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  // Fetch current user session
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data?.user) setCurrentUser(data.user);
        else setCurrentUser(null);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    }
  }, []);

  const fetchWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/wallet/balance", { credentials: "include" });
      const data = await res.json();
      if (data?.wallet) setWallet(data.wallet);
    } catch (e) {}
  }, []);

  const fetchPayoutAccounts = useCallback(async () => {
    try {
      const res = await fetch("/api/payout-accounts", { credentials: "include" });
      const data = await res.json();
      if (data?.accounts) {
        setPayoutAccounts(data.accounts);
        if (data.accounts.length > 0) {
          setSelectedPayoutId(data.accounts[0].id);
        } else {
          setIsAddingNewPayout(true);
        }
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    checkAuth();
    fetchPayoutAccounts();
    fetchWallet();
  }, [checkAuth, fetchPayoutAccounts, fetchWallet]);

  // 1-Click Instant Testnet Demo Sign-In
  const handleQuickDemoLogin = async () => {
    setDemoLoginLoading(true);
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data?.user) {
        setCurrentUser(data.user);
        setShowAuthModal(false);
        setError("");
        await fetchWallet();
        await fetchPayoutAccounts();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDemoLoginLoading(false);
    }
  };

  const fetchQuote = useCallback(async () => {
    const val = parseFloat(amountUsdt);
    if (!val || val <= 0) return;

    try {
      setQuoteLoading(true);
      setError("");
      const res = await fetch("/api/funds/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountUsdt: val, side, fiatCurrency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch quote");

      setQuote(data.quote);
      setTimer(data.quote.validitySeconds || 60);
    } catch (err: any) {
      console.warn("Quote fetch notice:", err?.message);
    } finally {
      setQuoteLoading(false);
    }
  }, [amountUsdt, side, fiatCurrency]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  // Sync bankName default with paymentChannel when selling
  useEffect(() => {
    if (paymentChannel === "JAZZCASH") {
      setNewPayout((p) => ({ ...p, bankName: "JazzCash" }));
    } else if (paymentChannel === "EASYPAISA") {
      setNewPayout((p) => ({ ...p, bankName: "Easypaisa" }));
    } else if (paymentChannel === "BANK_TRANSFER") {
      setNewPayout((p) => ({ ...p, bankName: p.bankName === "JazzCash" || p.bankName === "Easypaisa" ? "Meezan Bank" : p.bankName }));
    } else if (paymentChannel === "DEBIT_CREDIT_CARD") {
      setNewPayout((p) => ({ ...p, bankName: "Debit/Credit Card" }));
    }
  }, [paymentChannel]);

  // 60-second countdown timer for quote
  useEffect(() => {
    if (timer <= 0) {
      fetchQuote();
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer, fetchQuote]);

  const handleMaxAmount = () => {
    if (wallet && wallet.available > 0) {
      setAmountUsdt(wallet.available.toString());
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateOrder = async () => {
    setError("");

    // If user is unauthenticated, open clean sign-in prompt instead of raw error
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    setOrderLoading(true);

    try {
      const parsed = parseFloat(amountUsdt);
      if (side === "SELL" && wallet && parsed > wallet.available) {
        throw new Error(`Insufficient available USDT. Your balance is $${wallet.available.toFixed(2)} USDT.`);
      }

      if (side === "SELL" && isAddingNewPayout) {
        if (!newPayout.accountTitle.trim() || !newPayout.accountNumber.trim()) {
          throw new Error("Please enter your account title and number to receive payout.");
        }
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          side,
          amountUsdt: parsed,
          quoteId: quote?.id,
          paymentChannel,
          payoutAccountId: side === "SELL" && !isAddingNewPayout ? selectedPayoutId : undefined,
          newPayoutAccount: side === "SELL" && isAddingNewPayout ? {
            channel: paymentChannel,
            accountTitle: newPayout.accountTitle,
            accountNumber: newPayout.accountNumber,
            bankName: newPayout.bankName,
          } : undefined,
        }),
      });

      const data = await res.json();

      if (res.status === 401 || data.requiresAuth) {
        setShowAuthModal(true);
        return;
      }

      if (!res.ok) throw new Error(data.error || "Order execution failed");

      // Redirect to live order tracking screen
      router.push(`/funds/orders/${data.order.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to submit trade order");
      setShowConfirmModal(false);
    } finally {
      setOrderLoading(false);
    }
  };

  const currentBuyDest = buyDestinations[paymentChannel] || buyDestinations.BANK_TRANSFER;

  // Real-time calculation fallback so fiat is NEVER 0.00 while typing
  const estimatedRate = fiatCurrency === "PKR" ? 280 : fiatCurrency === "EUR" ? 0.92 : 1.0;
  const parsedAmount = parseFloat(amountUsdt) || 0;
  const liveFiatTotal = quote?.fiatAmountTotal ?? (parsedAmount > 0 ? Math.round(parsedAmount * estimatedRate * 100) / 100 : 0);
  const liveRate = quote?.fiatRate ?? estimatedRate;

  return (
    <div className="w-full bg-[#0B0E11] text-slate-100 py-4 sm:py-6 px-4 sm:px-6 lg:px-8 pb-28 md:pb-12">
      <div className="w-full max-w-6xl mx-auto space-y-5">
        
        {/* TOP STATUS BAR: Back Navigation, Account State & Live Quote Timer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Link
              href="/funds/add"
              className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Change Amount</span>
            </Link>
            <Link
              href="/dashboard"
              className="min-h-[44px] inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white transition px-2.5 py-1.5 rounded-xl hover:bg-white/5 hidden sm:inline-flex"
            >
              Dashboard
            </Link>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Live Timer Pill */}
            <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-[#181A20] px-3 py-2 rounded-xl border border-slate-800 font-mono">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Quote: <strong className="text-amber-400">{timer}s</strong></span>
            </div>

            {/* Auth Session Pill */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-2 rounded-xl font-medium">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="truncate max-w-[140px]">{currentUser.fullName || currentUser.email}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleQuickDemoLogin}
                  disabled={demoLoginLoading}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 text-black hover:bg-amber-300 transition flex items-center gap-1.5 shadow-md shadow-amber-400/20"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{demoLoginLoading ? "Signing in..." : "⚡ Quick Demo Login"}</span>
                </button>
                <Link
                  href={`/login?redirect=/funds/trade?amount=${amountUsdt}&side=${side}`}
                  className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 transition"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* RESPONSIVE BINANCE-STYLE TRADING DESK LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* LEFT / MAIN COLUMN (7/12): Buy/Sell Desk Form */}
          <div className="md:col-span-7 space-y-5">
            
            {/* Segmented Tabs (Buy [Green] vs Sell [Red]) */}
            <div className="p-1.5 rounded-2xl bg-[#181A20] border border-slate-800 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSide("BUY")}
                className={`min-h-[48px] py-3 rounded-xl font-black text-sm uppercase tracking-wider transition ${
                  side === "BUY"
                    ? "bg-[#0ECB81] text-black shadow-lg shadow-[#0ECB81]/20 font-extrabold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Buy USDT
              </button>
              <button
                type="button"
                onClick={() => setSide("SELL")}
                className={`min-h-[48px] py-3 rounded-xl font-black text-sm uppercase tracking-wider transition ${
                  side === "SELL"
                    ? "bg-[#F6465D] text-white shadow-lg shadow-[#F6465D]/20 font-extrabold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sell USDT
              </button>
            </div>

            {/* Trade Form Card */}
            <div className="bg-[#181A20] p-5 sm:p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
              
              {/* Error Alert Display */}
              {error && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 animate-scaleUp">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {/* Amount In / Amount Out Calculation Section */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span className="font-semibold text-white/80">{side === "BUY" ? "I Want to Buy:" : "I Want to Sell:"}</span>
                    {side === "SELL" && wallet && (
                      <button
                        type="button"
                        onClick={handleMaxAmount}
                        className="min-h-[32px] px-2 text-[11px] text-amber-400 hover:underline font-mono font-bold"
                      >
                        Available: ${wallet.available.toFixed(2)} USDT
                      </button>
                    )}
                  </div>
                  
                  <div className="relative rounded-2xl bg-[#0B0E11] border border-slate-800 p-3.5 flex items-center justify-between gap-2 focus-within:border-amber-400 transition-colors">
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label={side === "BUY" ? "USDT amount to buy" : "USDT amount to sell"}
                      value={amountUsdt}
                      onChange={(e) => setAmountUsdt(e.target.value.replace(/[^0-9.]/g, ""))}
                      placeholder="0.00"
                      className="w-full bg-transparent text-2xl font-black text-white focus:outline-none font-mono"
                    />
                    <span className="text-xs font-bold font-mono px-3 py-1.5 rounded-xl bg-slate-800 text-white shrink-0">
                      USDT
                    </span>
                  </div>

                  {/* Quick Preset Amount Pills */}
                  <div className="grid grid-cols-4 gap-2 mt-2.5">
                    {["50", "100", "500", "1000"].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmountUsdt(preset)}
                        className={`min-h-[44px] rounded-xl text-xs font-mono font-bold border transition ${
                          amountUsdt === preset
                            ? "bg-amber-400/20 border-amber-400 text-amber-300 shadow-sm"
                            : "bg-[#0B0E11] border-slate-800 text-slate-300 hover:bg-slate-800"
                        }`}
                      >
                        ${preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fiat Amount Row */}
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span className="font-semibold text-white/80">{side === "BUY" ? "I Will Pay (Fiat):" : "I Will Receive (Fiat):"}</span>
                    <select
                      aria-label="Select Fiat Currency"
                      value={fiatCurrency}
                      onChange={(e) => setFiatCurrency(e.target.value)}
                      className="bg-[#0B0E11] border border-slate-800 px-2.5 py-1 rounded-lg text-slate-200 text-xs font-bold focus:outline-none font-mono min-h-[32px]"
                    >
                      <option value="PKR">PKR (Pakistani Rupee)</option>
                      <option value="USD">USD (US Dollar)</option>
                      <option value="EUR">EUR (Euro)</option>
                    </select>
                  </div>
                  <div className="rounded-2xl bg-[#0B0E11] border border-slate-800 p-3.5 flex items-center justify-between gap-2">
                    <span className="text-2xl font-black text-emerald-400 font-mono truncate">
                      {liveFiatTotal.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold font-mono px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 shrink-0">
                      {fiatCurrency}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pricing Quote Summary */}
              <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-slate-800 space-y-1.5 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Unit Price:</span>
                  <span className="font-mono text-white font-semibold">
                    1 USDT ≈ {liveRate} {fiatCurrency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Fee (0.5%):</span>
                  <span className="font-mono text-slate-300">
                    ${quote?.feeUsdt || (parsedAmount * 0.005).toFixed(2)} USDT
                  </span>
                </div>
                <div className="flex justify-between font-bold text-white pt-1 border-t border-slate-800">
                  <span>Total Fiat Amount:</span>
                  <span className="font-mono text-emerald-400">
                    {liveFiatTotal.toLocaleString()} {fiatCurrency}
                  </span>
                </div>
              </div>

              {/* Payment Method Selector (JazzCash, EasyPaisa, Card, Bank Transfer) */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {side === "BUY" ? "Select Payment Channel (Source):" : "Select Payout Receiving Method:"}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: "JAZZCASH", label: "JazzCash", icon: Smartphone, highlight: "Instant" },
                    { id: "EASYPAISA", label: "EasyPaisa", icon: Smartphone, highlight: "Instant" },
                    { id: "BANK_TRANSFER", label: "Bank Transfer", icon: Building2, highlight: "IBAN" },
                    { id: "DEBIT_CREDIT_CARD", label: "Cards (Visa/MC)", icon: CreditCard, highlight: "3D Secure" },
                  ].map((channel) => {
                    const Icon = channel.icon;
                    const isSelected = paymentChannel === channel.id;
                    return (
                      <button
                        key={channel.id}
                        type="button"
                        onClick={() => setPaymentChannel(channel.id)}
                        className={`min-h-[48px] p-3 rounded-2xl border text-start flex items-center justify-between transition-all ${
                          isSelected
                            ? "bg-amber-400/15 border-amber-400 text-white shadow-md shadow-amber-400/10"
                            : "bg-[#0B0E11] border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/60"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-amber-400" : "text-slate-400"}`} />
                          <span className="text-xs font-bold">{channel.label}</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-white/50">
                          {channel.highlight}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* BUY FLOW: Live Payment Destination Preview */}
                {side === "BUY" && (
                  <div className="p-4 rounded-2xl bg-amber-400/5 border border-amber-400/20 space-y-2 text-xs">
                    <div className="flex items-center justify-between pb-1 border-b border-amber-400/10 gap-2">
                      <span className="font-bold text-amber-300 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="truncate">Send To ({currentBuyDest.name}):</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(currentBuyDest.number)}
                        className="min-h-[36px] px-2 text-[11px] text-amber-400 hover:underline flex items-center gap-1 shrink-0"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? "Copied!" : "Copy"}</span>
                      </button>
                    </div>

                    <div className="space-y-1 font-mono text-[11px]">
                      {currentBuyDest.bank && (
                        <div className="text-white/60">
                          Bank / Provider: <strong className="text-white">{currentBuyDest.bank}</strong>
                        </div>
                      )}
                      <div className="text-white/60">
                        Account Title: <strong className="text-white">{currentBuyDest.title}</strong>
                      </div>
                      <div className="text-white/60">
                        Account / Number: <strong className="text-amber-300 break-all">{currentBuyDest.number}</strong>
                      </div>
                      <div className="text-[10px] text-white/40 pt-1 border-t border-amber-400/10">
                        {currentBuyDest.note}
                      </div>
                    </div>
                  </div>
                )}

                {/* SELL FLOW: Select Payout Destination */}
                {side === "SELL" && (
                  <div className="space-y-3 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-300">Receiving Payout Destination:</span>
                      <button
                        type="button"
                        onClick={() => setIsAddingNewPayout(!isAddingNewPayout)}
                        className="min-h-[36px] text-xs text-amber-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isAddingNewPayout ? "Choose Saved Account" : "Add New Account"}</span>
                      </button>
                    </div>

                    {!isAddingNewPayout && payoutAccounts.length > 0 ? (
                      <div className="space-y-2">
                        {payoutAccounts.map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => setSelectedPayoutId(acc.id)}
                            className={`w-full min-h-[48px] p-3 rounded-2xl border text-start flex items-center justify-between text-xs transition ${
                              selectedPayoutId === acc.id
                                ? "bg-amber-400/15 border-amber-400 text-white"
                                : "bg-[#0B0E11] border-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            <div>
                              <div className="font-bold text-white">{acc.accountTitle}</div>
                              <div className="text-[11px] font-mono text-white/50">{acc.accountNumber} ({acc.bankName})</div>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-amber-400 font-mono">
                              {acc.channel}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-slate-800 space-y-3 text-xs">
                        <div className="space-y-1">
                          <label className="text-[10px] text-white/40 uppercase font-mono">Account Title / Full Name</label>
                          <input
                            type="text"
                            required
                            value={newPayout.accountTitle}
                            onChange={(e) => setNewPayout({ ...newPayout, accountTitle: e.target.value })}
                            placeholder="e.g. Muhammad Ali"
                            className="w-full min-h-[44px] bg-[#181A20] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] text-white/40 uppercase font-mono">
                            {paymentChannel === "JAZZCASH" || paymentChannel === "EASYPAISA"
                              ? "Mobile Number (03XXXXXXXXX)"
                              : paymentChannel === "DEBIT_CREDIT_CARD"
                              ? "Card Number (16 Digits)"
                              : "Account Number / IBAN (PK...)"}
                          </label>
                          <input
                            type="text"
                            inputMode={paymentChannel === "BANK_TRANSFER" ? "text" : "numeric"}
                            required
                            value={newPayout.accountNumber}
                            onChange={(e) => setNewPayout({ ...newPayout, accountNumber: e.target.value })}
                            placeholder={
                              paymentChannel === "JAZZCASH"
                                ? "0300-1234567"
                                : paymentChannel === "EASYPAISA"
                                ? "0345-1234567"
                                : paymentChannel === "DEBIT_CREDIT_CARD"
                                ? "4111 2222 3333 4444"
                                : "PK36MEZN0001090012345678"
                            }
                            className="w-full min-h-[44px] bg-[#181A20] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                          />
                        </div>

                        {paymentChannel === "BANK_TRANSFER" && (
                          <div className="space-y-1">
                            <label className="text-[10px] text-white/40 uppercase font-mono">Bank Name</label>
                            <input
                              type="text"
                              value={newPayout.bankName}
                              onChange={(e) => setNewPayout({ ...newPayout, bankName: e.target.value })}
                              placeholder="e.g. Meezan Bank, HBL, Bank Alfalah"
                              className="w-full min-h-[44px] bg-[#181A20] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action CTA Button */}
              <button
                type="button"
                disabled={orderLoading || quoteLoading}
                onClick={() => (side === "SELL" ? setShowConfirmModal(true) : handleCreateOrder())}
                className={`w-full min-h-[52px] py-4 px-6 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-xl ${
                  side === "BUY"
                    ? "bg-[#0ECB81] hover:bg-[#0ECB81]/90 text-black shadow-[#0ECB81]/25"
                    : "bg-[#F6465D] hover:bg-[#F6465D]/90 text-white shadow-[#F6465D]/25"
                }`}
              >
                <span>
                  {orderLoading
                    ? "Processing Order..."
                    : side === "BUY"
                    ? `Buy ${amountUsdt || "50"} USDT`
                    : `Sell ${amountUsdt || "50"} USDT`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN (5/12): Live Settlement Desk, Liquidity Proof & Escrow Guard */}
          <div className="md:col-span-5 space-y-4">
            
            {/* 1. Live Market & Settlement Desk Card */}
            <div className="bg-[#181A20] border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#0ECB81]" />
                  Live Settlement Desk
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  TESTNET ACTIVE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-[#0B0E11] border border-slate-800">
                  <span className="text-[10px] text-white/40 uppercase block">Reference Rate</span>
                  <span className="text-base font-bold text-white font-mono">{liveRate} {fiatCurrency}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#0B0E11] border border-slate-800">
                  <span className="text-[10px] text-white/40 uppercase block">Avg Settlement</span>
                  <span className="text-base font-bold text-emerald-400 font-mono">&lt; 5 mins</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#0B0E11] border border-slate-800 col-span-2">
                  <span className="text-[10px] text-white/40 uppercase block">Escrow Guard</span>
                  <span className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1.5 mt-0.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    Double-Entry Ledger Protected
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Verified Liquidity Providers */}
            <div className="bg-[#181A20] border border-slate-800 rounded-3xl p-5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Verified Liquidity Desks
                </span>
                <span className="text-[10px] text-slate-400 font-mono">4 Rails Supported</span>
              </div>

              <div className="space-y-2">
                {[
                  { name: "XRV Liquidity Desk Alpha", rails: "JazzCash / EasyPaisa / Meezan", speed: "< 3m", rate: "99.8% Fill" },
                  { name: "XRV Corporate Escrow Desk", rails: "Interbank Raast / IBAN", speed: "< 5m", rate: "99.9% Fill" },
                  { name: "3D-Secure Card Clearing", rails: "Visa / Mastercard Gateway", speed: "Instant", rate: "100% Mock" },
                ].map((p, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#0B0E11] border border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{p.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{p.rails}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-mono text-emerald-400 block font-bold">{p.rate}</span>
                      <span className="text-[9px] text-slate-500 font-mono">{p.speed}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Testnet Simulation Guarantee Banner */}
            <div className="p-4 rounded-3xl bg-amber-400/5 border border-amber-400/20 text-xs text-amber-300/80 space-y-1">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Zero Financial Risk Simulation</span>
              </div>
              <p className="text-[11px] text-white/60 leading-relaxed">
                Transactions operate on Binance Smart Chain Testnet and double-entry simulated fiat rails. Digital asset prices can change. No profit is promised.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AUTH REQUIRED MODAL — Appears gracefully if unauthenticated user clicks to place order */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-[#12161F] border border-white/15 rounded-t-3xl sm:rounded-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Sign In to Continue Trade</h3>
                  <p className="text-xs text-white/50 font-mono">Escrow Protection & Order Tracking</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/5 text-white/60 hover:text-white"
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-white/5 text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-white/40">Order Intent:</span>
                <span className="text-emerald-400 font-bold">{side} {amountUsdt} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Fiat Total:</span>
                <span className="text-white font-bold">{liveFiatTotal.toLocaleString()} {fiatCurrency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Payment Rail:</span>
                <span className="text-amber-300 font-bold">{paymentChannel.replace(/_/g, " ")}</span>
              </div>
            </div>

            <div className="space-y-3">
              {/* Option 1: 1-Click Testnet Demo Sign-In */}
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                disabled={demoLoginLoading}
                className="w-full min-h-[48px] py-3.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 transition-all disabled:opacity-60"
              >
                <Zap className="w-4 h-4" />
                <span>{demoLoginLoading ? "Signing In..." : "⚡ 1-Click Testnet Sign In (Demo Trader)"}</span>
              </button>

              {/* Option 2: Regular Email Sign In */}
              <Link
                href={`/login?redirect=/funds/trade?amount=${amountUsdt}&side=${side}`}
                className="w-full min-h-[44px] py-3 px-4 rounded-2xl bg-[#181D26] hover:bg-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/10 transition"
              >
                <LogIn className="w-4 h-4 text-slate-400" />
                <span>Sign In with Password</span>
              </Link>
            </div>

            <div className="text-center pt-2 border-t border-white/5">
              <Link
                href="/register"
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                Don&apos;t have an account? Register Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* SELL CONFIRMATION MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-[#12161F] border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4 animate-scaleUp">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-red-400" />
              Confirm Escrow Lock for Selling USDT
            </h3>

            <p className="text-xs text-white/60">
              You are selling <strong className="text-white font-mono">{amountUsdt} USDT</strong>. The USDT will be temporarily locked in our double-entry escrow ledger.
            </p>

            <div className="p-3.5 rounded-2xl bg-[#0B0E11] border border-white/5 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-white/40">USDT to Lock:</span>
                <span className="text-red-400 font-bold">${amountUsdt} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Payout Currency:</span>
                <span className="text-emerald-400 font-bold">{liveFiatTotal.toLocaleString()} {fiatCurrency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Receiving Rail:</span>
                <span className="text-amber-300 font-bold">{paymentChannel.replace(/_/g, " ")}</span>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/5 text-white/70 hover:text-white text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={orderLoading}
                onClick={handleCreateOrder}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#F6465D] hover:bg-[#F6465D]/90 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#F6465D]/25 transition"
              >
                {orderLoading ? "Processing..." : "Confirm & Lock Escrow"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TradeDeskPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex items-center justify-center text-amber-400">
        <RefreshCw className="w-8 h-8 animate-spin" />
      </div>
    }>
      <TradeDeskContent />
    </Suspense>
  );
}
