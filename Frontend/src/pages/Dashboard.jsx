import React, { useState, useRef, useCallback } from "react";
import {
  Send,
  Crown,
  User,
  FileUp,
  X,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  LogOut,
  Sparkles,
  HardDrive,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "../Projcomponents/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../Projcomponents/components/ui/card";
import { Label } from "../Projcomponents/components/ui/label";
import UserSearchBar from "../Projcomponents/UserSearchBar";

const PLAN_CONFIG = {
  free: {
    label: "Free",
    maxFileSizeMB: 100,
    maxTotalBytes: 100 * 1024 * 1024,
    badgeClass: "bg-[#e1e8e0] text-[#4f6654] border-[#c7d4c5]",
    description: "Up to 100 MB per file",
  },
  premium: {
    label: "Premium",
    maxFileSizeMB: 5120,
    maxTotalBytes: 10 * 1024 * 1024 * 1024,
    badgeClass: "bg-[#ede3fa] text-[#563e6e] border-[#d3bef0]",
    description: "Up to 5 GB per file",
  },
  team: {
    label: "Team",
    maxFileSizeMB: 10240,
    maxTotalBytes: 10 * 1024 * 1024 * 1024,
    badgeClass: "bg-[#f6e8d5] text-[#7c5627] border-[#e6cfa9]",
    description: "Up to 10 GB per file",
  },
};

function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const sizeValue = bytes / Math.pow(1024, unitIndex);
  return `${sizeValue.toFixed(sizeValue >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function Dashboard({
  user: initialUser,
  usersList,
  initialSentCount = 0,
  onLogout,
  onUserUpdate,
  onProceedToPayment,
  onSelectRecipient,
}) {
  const [user, setUser] = useState(
    initialUser || {
      username: "PeerUser",
      email: "peer@example.com",
      plan: "free",
      peerId: "peer-8492-luma",
    }
  );
  const [selectedPlan, setSelectedPlan] = useState(initialUser?.plan || "free");
  const [updatingPlan, setUpdatingPlan] = useState(false);

  const [selectedRecipient, setSelectedRecipient] = useState(null);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [pendingUpgradePlan, setPendingUpgradePlan] = useState(null);

  const [totalFilesSent, setTotalFilesSent] = useState(initialSentCount);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [tooBigFile, setTooBigFile] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const fileInputRef = useRef(null);

  const currentPlanInfo = PLAN_CONFIG[user.plan] || PLAN_CONFIG.free;
  const maxFileBytes = currentPlanInfo.maxFileSizeMB * 1024 * 1024;
  const maxPlanBytes = currentPlanInfo.maxTotalBytes;

  let totalBytes = 0;
  selectedFiles.forEach((file) => {
    if (file && typeof file.size === "number") {
      totalBytes += file.size;
    }
  });

  const usedPercent = maxPlanBytes > 0 ? (totalBytes / maxPlanBytes) * 100 : 0;
  const barWidthPercent = Math.min(Math.max(usedPercent, 0), 100);
  const isBetween80And90 = usedPercent >= 80 && usedPercent <= 90;
  const showUpgradePrompt = tooBigFile || isBetween80And90;

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const handleChooseRecipient = (targetUser) => {
    setSelectedRecipient(targetUser);
    if (onSelectRecipient) onSelectRecipient(targetUser);
    toast.success(`Selected ${targetUser.username} (${targetUser.peerId}) as peer.`);
  };

  const handleFileChange = (e) => {
    const pickedFiles = Array.from(e.target.files || []);
    if (!pickedFiles.length) return;

    const goodFiles = [];
    let foundBigFile = false;

    pickedFiles.forEach((file) => {
      if (file.size > maxFileBytes) {
        foundBigFile = true;
      } else {
        goodFiles.push(file);
      }
    });

    setTooBigFile(foundBigFile);
    if (goodFiles.length) {
      setSelectedFiles((prev) => [...prev, ...goodFiles]);
    }

    e.target.value = "";
  };

  const removeFile = (indexToRemove) => {
    setSelectedFiles((prev) => {
      const updated = prev.filter((_, idx) => idx !== indexToRemove);
      const stillHasBigFile = updated.some((file) => file.size > maxFileBytes);
      setTooBigFile(stillHasBigFile);
      return updated;
    });
  };

  const handleSendFiles = async () => {
    if (!selectedFiles.length) {
      toast.error("Please select at least one file first.");
      return;
    }

    setIsSending(true);
    try {
      const countToAdd = selectedFiles.length;
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

      await fetch(`${apiUrl}/api/transfers/record`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          filesSentCount: countToAdd,
          totalBytes,
          recipientPeerId: selectedRecipient?.peerId || null,
        }),
      }).catch(() => null);

      setTotalFilesSent((prev) => prev + countToAdd);
      setSelectedFiles([]);
      setTooBigFile(false);
      toast.success(
        selectedRecipient
          ? `Sent ${countToAdd} file(s) to ${selectedRecipient.username}!`
          : countToAdd === 1
          ? "1 file queued for P2P transfer!"
          : `${countToAdd} files queued for P2P transfer!`
      );
    } finally {
      setIsSending(false);
    }
  };

  const applyPlanChange = async (nextPlan) => {
    setUpdatingPlan(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
      const res = await fetch(`${apiUrl}/api/user/plan`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ plan: nextPlan }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok && res.status !== 404) {
        toast.error(data.message || "Could not update plan.");
        setSelectedPlan(user.plan);
        return;
      }

      const updatedUser = { ...user, plan: nextPlan };
      setUser(updatedUser);
      setSelectedPlan(nextPlan);
      setTooBigFile(false);
      if (onUserUpdate) onUserUpdate(updatedUser);
      toast.success(`Plan switched to ${PLAN_CONFIG[nextPlan].label}.`);
    } catch {
      const updatedUser = { ...user, plan: nextPlan };
      setUser(updatedUser);
      setSelectedPlan(nextPlan);
      setTooBigFile(false);
      if (onUserUpdate) onUserUpdate(updatedUser);
      toast.success(`Plan switched to ${PLAN_CONFIG[nextPlan].label}.`);
    } finally {
      setUpdatingPlan(false);
    }
  };

  const handlePlanChange = async (nextPlan) => {
    if (nextPlan === user.plan) return;

    if (user.plan === "free" && nextPlan === "premium") {
      setPendingUpgradePlan(nextPlan);
      setIsPaymentDialogOpen(true);
      return;
    }

    setSelectedPlan(nextPlan);
    await applyPlanChange(nextPlan);
  };

  const handleUpgradeButtonClick = useCallback(() => {
    if (user.plan === "free") {
      setPendingUpgradePlan("premium");
      setIsPaymentDialogOpen(true);
    } else {
      setSelectedPlan("team");
      applyPlanChange("team");
    }
  }, [user.plan]);

  const handleCancelPaymentDialog = () => {
    setIsPaymentDialogOpen(false);
    setPendingUpgradePlan(null);
    setSelectedPlan(user.plan);
  };

  const handleGoToPaymentGateway = () => {
    const targetPlan = pendingUpgradePlan || "premium";
    setIsPaymentDialogOpen(false);
    setPendingUpgradePlan(null);

    if (onProceedToPayment) {
      onProceedToPayment({ amount: 50, currency: "USD", plan: targetPlan });
      return;
    }

    const gatewayUrl = import.meta.env.VITE_PAYMENT_GATEWAY_URL;
    if (gatewayUrl) {
      window.location.href = `${gatewayUrl}?plan=${targetPlan}&amount=50`;
      return;
    }

    toast.info("Redirecting to payment gateway ($50 for Premium)...");
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#6d5287] via-[#5a4173] to-[#3f2b54] px-4 py-8 sm:px-8 text-[#f6f1fa]">
      <div className="mx-auto max-w-6xl space-y-8">
        <UserSearchBar
          currentUserEmail={user.email}
          usersList={usersList}
          selectedRecipient={selectedRecipient}
          onSelectRecipient={handleChooseRecipient}
          onClearRecipient={() => setSelectedRecipient(null)}
        />

        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 px-6 py-4 backdrop-blur-xs shadow-sm">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#e5dcf0]">
              <Sparkles className="h-3.5 w-3.5 text-[#d8c7eb]" />
              <span>Luma P2P Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Welcome back, {user.username}
            </h1>
          </div>

          <Button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="rounded-xl bg-[#faf6ef] text-[#4f3a66] hover:bg-white font-medium shadow-sm gap-2"
          >
            <User className="h-4 w-4 text-[#6d8271]" />
            User Info
          </Button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="rounded-2xl border border-white/50 bg-[#faf6ef]/95 text-[#4f3a66] shadow-lg shadow-[#271836]/25">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold uppercase tracking-wider text-[#6e6459]">
                  Total Files Sent
                </CardDescription>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e1e8e0] text-[#6d8271]">
                  <Send className="h-5 w-5" />
                </div>
              </div>
              <CardTitle className="text-4xl font-bold tracking-tight text-[#4f3a66] pt-1">
                {totalFilesSent}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[#6e6459]">
                Direct browser-to-browser transfers completed in your session.
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-white/50 bg-[#faf6ef]/95 text-[#4f3a66] shadow-lg shadow-[#271836]/25">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold uppercase tracking-wider text-[#6e6459]">
                  Total File Size
                </CardDescription>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e1e8e0] text-[#6d8271]">
                  <HardDrive className="h-5 w-5" />
                </div>
              </div>
              <CardTitle className="text-3xl font-bold tracking-tight text-[#4f3a66] pt-1">
                {formatFileSize(totalBytes)} /{" "}
                {currentPlanInfo.label === "Free" ? "100 MB" : "10 GB"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {/* Thin pictorial progress bar for plan size usage */}
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(barWidthPercent)}
                className="h-1.5 w-full overflow-hidden rounded-full bg-[#e6dfd2]"
              >
                <div
                  style={{ width: `${barWidthPercent}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    showUpgradePrompt ? "bg-[#8c4a6b]" : "bg-[#63497a]"
                  }`}
                />
              </div>

              {showUpgradePrompt ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-[#4f3a66]">
                    If you want, you can upgrade plan.
                  </p>
                  <button
                    type="button"
                    onClick={handleUpgradeButtonClick}
                    className="rounded-lg bg-[red] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Upgrade Plan
                  </button>
                </div>
              ) : (
                <p className="text-sm text-[#6e6459]">
                  {selectedFiles.length > 0
                    ? `${Math.ceil(usedPercent)}% of your ${currentPlanInfo.label} plan used.`
                    : "Pick files to check their size against your plan."}
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-white/50 bg-[#faf6ef]/95 text-[#4f3a66] shadow-lg shadow-[#271836]/25">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardDescription className="text-xs font-semibold uppercase tracking-wider text-[#6e6459]">
                    Current Plan Type
                  </CardDescription>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${currentPlanInfo.badgeClass}`}
                    >
                      <Crown className="h-3.5 w-3.5" />
                      {currentPlanInfo.label}
                    </span>
                    <span className="text-xs text-[#6e6459]">
                      {currentPlanInfo.description}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-2 pt-1">
              <Label
                htmlFor="plan-selector"
                className="text-xs font-medium text-[#4f3a66]"
              >
                Change Plan Type
              </Label>
              <div className="flex items-center gap-3">
                <select
                  id="plan-selector"
                  value={selectedPlan}
                  disabled={updatingPlan}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#dfd7c8] bg-white px-3 text-sm font-medium text-[#3d342b] focus:outline-none focus:ring-2 focus:ring-[#63497a]"
                >
                  <option value="free">Free — Up to 100 MB / file</option>
                  <option value="premium">Premium — $50 · Up to 5 GB / file</option>
                  <option value="team">Team — Up to 10 GB / file</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <Card className="rounded-2xl border border-white/50 bg-[#faf6ef]/95 text-[#4f3a66] shadow-xl shadow-[#271836]/30">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e1e8e0] text-[#6d8271]">
                  <FileUp className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-xl font-semibold text-[#4f3a66]">
                    Select Files to Share
                  </CardTitle>
                  <CardDescription className="text-sm text-[#6e6459]">
                    {selectedRecipient
                      ? `Sending to ${selectedRecipient.username} (${selectedRecipient.peerId}) · Max ${currentPlanInfo.maxFileSizeMB} MB per file.`
                      : `Choose files from your device to prepare a transfer (Max ${currentPlanInfo.maxFileSizeMB} MB per file).`}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-[#c8bdd4] bg-white/80 p-8 text-center transition hover:border-[#63497a] hover:bg-white"
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#ede3fa] text-[#63497a]">
                  <HardDrive className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-[#4f3a66]">
                  Click to select files from your computer
                </p>
                <p className="mt-1 text-xs text-[#6e6459]">
                  Supports documents, archives, media, and project bundles
                </p>
              </div>

              {selectedFiles.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#6e6459]">
                    <span>Selected Files ({selectedFiles.length})</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFiles([]);
                        setTooBigFile(false);
                      }}
                      className="text-[#63497a] hover:underline"
                    >
                      Clear all
                    </button>
                  </div>

                  <ul className="divide-y divide-[#ebe4d8] rounded-xl border border-[#e7e0d3] bg-white">
                    {selectedFiles.map((file, index) => (
                      <li
                        key={`${file.name}-${file.size}-${index}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-[#3d342b]">
                            {file.name}
                          </p>
                          <p className="text-xs text-[#7c7267]">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          aria-label={`Remove ${file.name}`}
                          className="rounded-lg p-1.5 text-[#7c7267] hover:bg-[#f7f2ea] hover:text-[#4f3a66]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="flex justify-end pt-2">
                    <Button
                      type="button"
                      disabled={isSending}
                      onClick={handleSendFiles}
                      className="h-11 rounded-xl bg-[#63497a] hover:bg-[#503966] px-6 text-white font-medium gap-2"
                    >
                      <Send className="h-4 w-4" />
                      {isSending ? "Preparing Transfer..." : "Send Selected Files"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      {isPaymentDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="premium-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={handleCancelPaymentDialog}
            className="fixed inset-0 bg-[#1c1029]/65 backdrop-blur-2xs"
          />

          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/50 bg-[#faf6ef] p-6 text-[#4f3a66] shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ede3fa] text-[#63497a]">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="premium-payment-title"
                    className="text-lg font-semibold text-[#4f3a66]"
                  >
                    Upgrade to Premium
                  </h2>
                  <p className="text-xs text-[#6e6459]">
                    Free to Premium Plan
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCancelPaymentDialog}
                aria-label="Close payment dialog"
                className="rounded-lg p-1.5 text-[#6e6459] hover:bg-[#efe8dc] hover:text-[#4f3a66]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-[#e7e0d3] bg-white p-4 text-sm text-[#3d342b]">
              Please complete the payment of{" "}
              <span className="font-bold text-[#63497a]">$50</span> to upgrade
              from the Free plan to the Premium plan.
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelPaymentDialog}
                className="rounded-xl border-[#dfd7c8] text-[#4f3a66] hover:bg-[#efe8dc]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleGoToPaymentGateway}
                className="rounded-xl bg-[#63497a] hover:bg-[#503966] text-white font-medium gap-2"
              >
                <CreditCard className="h-4 w-4" />
                Proceed to Payment Gateway
              </Button>
            </div>
          </div>
        </div>
      )}

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 bg-[#1c1029]/60 backdrop-blur-2xs transition-opacity"
          />

          <aside
            aria-label="User Information Drawer"
            className="relative z-10 flex h-full w-full max-w-sm flex-col justify-between border-l border-white/20 bg-[#faf6ef] p-6 text-[#4f3a66] shadow-2xl"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#e6dfd2] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e1e8e0] text-[#6d8271]">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-[#4f3a66]">
                      User Info
                    </h2>
                    <p className="text-xs text-[#6e6459]">Account and Peer Profile</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close User Info drawer"
                  className="rounded-lg p-1.5 text-[#6e6459] hover:bg-[#efe8dc] hover:text-[#4f3a66]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4 rounded-xl border border-[#e7e0d3] bg-white p-4 text-sm">
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#7c7267]">
                    Username
                  </span>
                  <p className="mt-0.5 font-semibold text-[#3d342b]">
                    {user.username}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#7c7267]">
                    Email Address
                  </span>
                  <p className="mt-0.5 font-medium text-[#3d342b] break-all">
                    {user.email}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#7c7267]">
                    Active Plan
                  </span>
                  <p className="mt-0.5 font-semibold capitalize text-[#63497a]">
                    {currentPlanInfo.label}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-[#7c7267]">
                    Peer ID
                  </span>
                  <p className="mt-0.5 rounded-md bg-[#f5f0e6] px-2.5 py-1 font-mono text-xs text-[#4f3a66]">
                    {user.peerId || "peer-ready"}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1 text-xs font-medium text-[#4f6654]">
                  <CheckCircle2 className="h-4 w-4 text-[#6d8271]" />
                  <span>Verified session</span>
                  <ShieldCheck className="ml-auto h-4 w-4 text-[#63497a]" />
                </div>
              </div>
            </div>

            <div className="border-t border-[#e6dfd2] pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDrawerOpen(false);
                  if (onLogout) onLogout();
                }}
                className="w-full justify-center gap-2 rounded-xl border-[#dfd7c8] text-[#4f3a66] hover:bg-[#efe8dc]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Dashboard;