"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  X,
  CreditCard,
  TrendingUp,
  Edit2,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";
import { Sub } from "../../../types/types";
import {
  getSubscriptions,
  deleteSubscription,
  addSubscription,
  editSubscription,
} from "@/api/api";
import {
  Button,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { motion, AnimatePresence } from "motion/react";
dayjs.extend(utc);

export default function Subscription() {
  const popularSubscriptions = [
    "Netflix",
    "Spotify",
    "Apple Music",
    "YouTube Premium",
    "Amazon Prime",
    "Disney+",
    "Hulu",
    "Crave",
    "TSN",
    "DAZN",
    "iCloud",
    "Google One",
    "Dropbox",
    "Microsoft 365",
    "Adobe Creative Cloud",
    "Notion",
    "Canva",
    "ChatGPT Plus",
  ];

  const [subs, setSubs] = useState<Sub[]>([]);
  const [update, setUpdate] = useState(0);
  const [message, setMessage] = useState("");
  const [mesDialog, setMesDialog] = useState(false);
  //subscription form
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const handleClose = () => setOpen(false);
  //page, pagesize
  const [page, setPage] = useState(1);

  const pageSize = 5;
  const [hasMore, setHasMore] = useState(true);
  //total subs, monthly cost from backend ->
  const [totalCount, setTotalCount] = useState(0);
  const [totalMonthly, setTotalMonthly] = useState(0);
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [subId, setSubId] = useState(0);
  const [renewalOption, setRenewalOption] = useState<"all" | "new" | null>(
    null,
  );

  const handleOpen = (openMode: "add" | "edit", sub?: Sub) => () => {
    setMode(openMode);
    if (openMode === "edit" && sub) {
      setName(sub.name);
      setAmount(String(sub.amount));
      setBillingCycle(sub.billingCycle || "monthly");
      setDate(dayjs(sub.nextRenewalDate).format("YYYY-MM-DD"));
      setRenewalOption(null);
      setSubId(sub.id);
    } else {
      setName("");
      setAmount("");
      setDate(dayjs().format("YYYY-MM-DD"));
      setRenewalOption(null);
    }
    setOpen(true);
  };

  const calculateNextBill = function (cycle: string, dateNext: Date) {
    const nextDate = new Date(dateNext);
    if (cycle === "weekly") {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (cycle === "biweekly") {
      nextDate.setDate(nextDate.getDate() + 14);
    } else if (cycle === "monthly") {
      nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (cycle === "quarterly") {
      nextDate.setMonth(nextDate.getMonth() + 3);
    } else if (cycle === "yearly") {
      nextDate.setFullYear(nextDate.getFullYear() + 1);
    }

    return nextDate;
  };

  const handleCloseMes = async function () {
    setMesDialog(false);
  };

  function getIconUrl(name?: string) {
    if (!name) return null;

    const slug = name
      .toLowerCase()
      .replace(/\+/g, "plus")
      .replace(/\s+/g, "")
      .replace(/\./g, "");

    return `https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/${slug}.svg`;
  }

  const handleDelete = async function (id: number) {
    try {
      const del = await deleteSubscription(String(id));
      if (del) {
        setUpdate((prevUpdate) => prevUpdate + 1);
        setMessage("Successfully deleted subscription!");
      } else {
        setMessage("Could not delete subscription.");
      }
      setMesDialog(true);
    } catch (err: any) {
      console.log(err);

      if (err.message) {
        setMessage(err.message);
      } else if (err?.errors) {
        setMessage(err.errors[0]?.msg);
      } else {
        setMessage("An unexpected error occurred.");
      }
      setMesDialog(true);
    }
  };

  const handleSave = async () => {
    try {
      if (!name.trim() || !amount || !date) {
        setMessage("Please fill in name, amount, and date.");
        setMesDialog(true);
        return;
      }

      if (mode === "add") {
        await addSubscription(
          name.trim(),
          Number(amount),
          new Date(date),
          billingCycle,
          calculateNextBill(billingCycle, new Date(date)),
        );

        setMessage("Successfully added subscription!");
        setMesDialog(true);
      } else {
        await editSubscription(
          subId,
          name.trim(),
          Number(amount),
          new Date(date),
          billingCycle,
          new Date(date),
          renewalOption,
        );
        setMessage("Successfully edited subscription!");
        setMesDialog(true);
      }

      setUpdate((prev) => prev + 1);

      setName("");
      setAmount("");
      setDate(dayjs().format("YYYY-MM-DD"));
      setBillingCycle("monthly");
      handleClose();
    } catch (err: any) {
      console.log(err);
      setMessage(err?.message || "Failed to add subscription.");
      setMesDialog(true);
    }
  };
  //get subscription on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await getSubscriptions(page, pageSize);
        if (res?.subs) {
          setSubs(res.subs);
          setHasMore(Boolean(res.hasMore));
          setTotalCount(res.total);
          setTotalMonthly(res.totalMonthly);
        } else {
          setSubs([]);
          setHasMore(false);
        }
      } catch (error) {}
    })();
  }, [page, update]);

  return (
    <>
      <Dialog
        open={mesDialog}
        onClose={handleCloseMes}
        PaperProps={{
          sx: {
            backgroundColor: "#FFFFFF",
            border: "3px solid #000000",
            color: "#000000",
            borderRadius: 0,
            boxShadow: "8px 8px 0px rgba(0,0,0,1)",
          },
        }}
      >
        <DialogContent sx={{ padding: "32px", minWidth: "320px" }}>
          <DialogContentText sx={{ color: "#000000", fontSize: "16px" }}>
            {message}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: "0 32px 24px 32px" }}>
          <Button
            onClick={handleCloseMes}
            sx={{
              backgroundColor: "#000000",
              color: "#ffffff",
              padding: "10px 24px",
              borderRadius: 0,
              "&:hover": {
                backgroundColor: "#333333",
              },
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
      {/* sub form */}
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        PaperProps={{
          sx: {
            width: "600px",
            border: "3px solid #000000",
            borderRadius: 0,
            boxShadow: "12px 12px 0px rgba(0,0,0,1)",
          },
        }}
      >
        <DialogContent className="flex flex-col gap-6 p-8">
          <div className="flex items-center gap-3 pb-4 border-b-2 border-black">
            <div className="w-10 h-10 bg-black flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-3xl text-black">
              {mode === "add" ? "Add Subscription" : "Edit Subscription"}
            </h2>
          </div>

          {mode === "add" && (
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-600 uppercase tracking-wide">
                Name
              </label>
              <Autocomplete
                freeSolo
                options={popularSubscriptions}
                value={name}
                onInputChange={(_, newValue) => setName(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Subscription Name"
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 0,
                        fontSize: "1.125rem",
                        "& fieldset": {
                          borderColor: "#000000",
                          borderWidth: "2px",
                        },
                        "&:hover fieldset": {
                          borderColor: "#000000",
                          borderWidth: "2px",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "#000000",
                          borderWidth: "3px",
                        },
                      },
                    }}
                  />
                )}
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-600 uppercase tracking-wide">
              Amount ($)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="border-2 border-black px-4 py-3 text-lg focus:border-black focus:outline-none focus:ring-0 transition-all hover:shadow-[4px_4px_0px_rgba(0,0,0,1)]"
              placeholder="0.00"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-600 uppercase tracking-wide">
              Billing Cycle
            </label>
            <TextField
              select
              value={billingCycle}
              onChange={(e) => setBillingCycle(e.target.value)}
              SelectProps={{ native: true }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 0,
                  fontSize: "1.125rem",
                  "& fieldset": { borderColor: "#000000", borderWidth: "2px" },
                  "&:hover fieldset": {
                    borderColor: "#000000",
                    borderWidth: "2px",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#000000",
                    borderWidth: "3px",
                  },
                },
              }}
            >
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </TextField>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="billing-date"
              className="text-sm text-gray-600 uppercase tracking-wide"
            >
              Billing Date
            </label>
            <input
              id="billing-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-2 border-black px-4 py-3 text-lg focus:border-black focus:outline-none focus:ring-0 transition-all hover:shadow-[4px_4px_0px_rgba(0,0,0,1)]"
            />
          </div>
          {mode === "edit" && (
            <div className="space-y-3 pt-4 border-t-2 border-gray-300">
              <p className="text-sm uppercase tracking-wide text-gray-700">
                Update Preference:
              </p>
              <label className="flex items-center space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-5 h-5 border-2 border-black accent-black cursor-pointer"
                  checked={renewalOption === "all"}
                  onChange={() =>
                    setRenewalOption(renewalOption === "all" ? "new" : "all")
                  }
                />
                <span className="text-black group-hover:translate-x-1 transition-transform">
                  Apply to all renewals
                </span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-5 h-5 border-2 border-black accent-black cursor-pointer"
                  checked={renewalOption === "new"}
                  onChange={() =>
                    setRenewalOption(renewalOption === "new" ? "all" : "new")
                  }
                />
                <span className="text-black group-hover:translate-x-1 transition-transform">
                  Apply to new renewals only
                </span>
              </label>
            </div>
          )}
        </DialogContent>

        <DialogActions className="px-8 pb-8 flex gap-4">
          <Button
            onClick={handleClose}
            sx={{
              flex: 1,
              borderRadius: 0,
              border: "2px solid #000000",
              color: "#000000",
              fontWeight: "bold",
              py: 1.5,
              fontSize: "14px",
              letterSpacing: "0.05em",
              "&:hover": {
                backgroundColor: "#f5f5f5",
                border: "2px solid #000000",
                boxShadow: "4px 4px 0px rgba(0,0,0,1)",
              },
            }}
            variant="outlined"
          >
            CANCEL
          </Button>

          <Button
            type="button"
            onClick={handleSave}
            sx={{
              flex: 1,
              borderRadius: 0,
              backgroundColor: "#000000",
              color: "#ffffff",
              fontWeight: "bold",
              py: 1.5,
              fontSize: "14px",
              letterSpacing: "0.05em",
              "&:hover": {
                backgroundColor: "#333333",
                boxShadow: "4px 4px 0px rgba(0,0,0,0.5)",
              },
            }}
            variant="contained"
            disableElevation
          >
            SAVE
          </Button>
        </DialogActions>
      </Dialog>

      <div className="min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-200">
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-white border-4 border-black shadow-[16px_16px_0px_rgba(0,0,0,1)] mb-8">
              {/* Header */}
              <div className="bg-black text-white px-8 py-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-black" />
                  </div>
                  <h1 className="text-3xl tracking-tight">
                    Your Subscriptions
                  </h1>
                </div>
                <button
                  className="flex items-center gap-2 bg-white text-black cursor-pointer px-6 py-3 hover:bg-gray-200 transition-all border-2 border-white hover:shadow-[4px_4px_0px_rgba(255,255,255,0.3)] active:translate-x-1 active:translate-y-1 active:shadow-none"
                  onClick={handleOpen("add")}
                >
                  <Plus className="w-5 h-5" />
                  <span className="uppercase tracking-wide text-sm">
                    Add Subscription
                  </span>
                </button>
              </div>

              {/* Summary Box */}
              <div className="border-b-4 border-black p-8 bg-gradient-to-br from-gray-50 to-white">
                <div className="grid grid-cols-3 gap-8">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="group"
                  >
                    <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">
                      Total Subscriptions
                    </div>
                    <div className="text-5xl text-black group-hover:scale-105 transition-transform">
                      {totalCount}
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="group"
                  >
                    <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">
                      Monthly Cost
                    </div>
                    <div className="text-5xl text-black group-hover:scale-105 transition-transform">
                      ${(totalMonthly || 0).toFixed(2)}
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="group"
                  >
                    <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">
                      Annual Cost
                    </div>
                    <div className="text-5xl text-black group-hover:scale-105 transition-transform">
                      ${((totalMonthly || 0) * 12).toFixed(2)}
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Subscriptions List */}
              <div className="p-8">
                <AnimatePresence mode="wait">
                  <div className="space-y-4">
                    {subs.map((subscription, index) => (
                      <motion.div
                        key={subscription.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group border-2 border-gray-300 hover:border-black p-6 bg-white hover:bg-gray-50 transition-all duration-300 hover:shadow-[8px_8px_0px_rgba(0,0,0,1)] hover:-translate-x-1 hover:-translate-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-4 mb-2">
                              <div className="w-10 h-10 bg-black flex items-center justify-center p-2 group-hover:scale-110 transition-transform">
                                <img
                                  src={
                                    getIconUrl(subscription.name) ??
                                    "/icons/default-subscription.svg"
                                  }
                                  className="w-full h-full invert"
                                  onError={(e) =>
                                    (e.currentTarget.style.display = "none")
                                  }
                                  alt=""
                                />
                              </div>
                              <div>
                                <div className="text-xl text-black group-hover:translate-x-2 transition-transform">
                                  {subscription.name}
                                </div>
                                <div className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                                  <Calendar className="w-4 h-4" />
                                  <span className="uppercase tracking-wide text-xs">
                                    Next billing:{" "}
                                    {dayjs
                                      .utc(subscription.nextRenewalDate)
                                      .format("MMM DD, YYYY")}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-3xl text-black">
                              ${subscription.amount.toFixed(2)}
                            </div>
                            <button
                              data-testid={`edit-sub-${subscription.id}`}
                              className="border-2 border-gray-300 hover:border-black p-3 cursor-pointer hover:bg-black hover:text-white transition-all group/btn"
                              onClick={handleOpen("edit", subscription)}
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                              data-testid={`delete-sub-${subscription.id}`}
                              className="border-2 border-gray-300 hover:border-black p-3 cursor-pointer hover:bg-black transition-all group/btn"
                              onClick={() => handleDelete(subscription.id)}
                            >
                              <X className="w-5 h-5 text-gray-600 group-hover/btn:text-white" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </AnimatePresence>

                <div className="mt-12 pt-8 border-t-2 border-gray-200">
                  <div className="text-center text-sm text-gray-500 uppercase tracking-widest mb-6">
                    Tip: Cancel unused subscriptions to save money
                  </div>
                  <div className="flex justify-center items-center gap-6">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="flex items-center gap-2 border-2 border-black bg-white px-6 py-3 disabled:border-gray-300 disabled:text-gray-400 hover:bg-black hover:text-white transition-all disabled:hover:bg-white disabled:hover:text-gray-400 uppercase tracking-wide text-sm hover:shadow-[4px_4px_0px_rgba(0,0,0,0.3)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:active:translate-x-0 disabled:active:translate-y-0"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      Previous
                    </button>

                    <div className="px-6 py-3 bg-black text-white text-sm uppercase tracking-wider">
                      Page {page} /{" "}
                      {Math.max(1, Math.ceil(totalCount / pageSize))}
                    </div>

                    <button
                      onClick={() => hasMore && setPage((p) => p + 1)}
                      disabled={!hasMore}
                      className="flex items-center gap-2 border-2 border-black bg-white px-6 py-3 disabled:border-gray-300 disabled:text-gray-400 hover:bg-black hover:text-white transition-all disabled:hover:bg-white disabled:hover:text-gray-400 uppercase tracking-wide text-sm hover:shadow-[4px_4px_0px_rgba(0,0,0,0.3)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:active:translate-x-0 disabled:active:translate-y-0"
                    >
                      Next
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
