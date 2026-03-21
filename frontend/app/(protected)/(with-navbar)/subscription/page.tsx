"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { Expense } from "../../../types/types";
import { getSubscriptions, deleteSubscription, addSubscription, editSubscription } from "@/api/api";
import {
  Button,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc';
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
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

  const router = useRouter();
  const [subs, setSubs] = useState<Expense[]>([]);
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
  const [renewalOption, setRenewalOption] = useState<"all" | "new" | null>(null);

  const handleOpen = (openMode: "add" | "edit", sub?: Expense) => () => {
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

  const calculateNextBill = function (cycle: string, date: date) {
    const nextDate = new Date(date);
    if (cycle === 'weekly') {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (cycle === 'biweekly') {
      nextDate.setDate(nextDate.getDate() + 14);
    } else if (cycle === 'monthly') {
      nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (cycle === 'quarterly') {
      nextDate.setMonth(nextDate.getMonth() + 3);
    } else if (cycle === 'yearly') {
      nextDate.setFullYear(nextDate.getFullYear() + 1);
    }

    return nextDate;
  }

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
        setMessage("Successfully deleted expense!");
      } else {
        setMessage("Could not delete expense.");
      }
      setMesDialog(true);
    } catch (err: any) {
      //fix this -> messy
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

      if (mode === 'add'){

        await addSubscription(
          name.trim(),
          Number(amount),
          new Date(date),
          billingCycle,
          calculateNextBill(billingCycle, new Date(date))
        );

        setMessage("Successfully added subscription!");
        setMesDialog(true);
      }

      else{
        await editSubscription(
          subId,
          name.trim(),
          Number(amount),
          new Date(date),
          billingCycle,
          new Date(date),
          renewalOption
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
            border: "2px solid #222d3a",
            color: "#000000",
          },
        }}
      >
        <DialogContent>
          <DialogContentText>{message}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseMes}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* sub form */}
      <Dialog //form cycled from other screen -> catagory is locked
        open={open}
        onClose={handleClose}
        maxWidth="md"
        PaperProps={{
          sx: {
            width: "600px",
            border: "2px solid #222d3a",
          },
        }}
      >
        <DialogContent className="flex flex-col gap-6  p-6">
          <h2 className="text-2xl font-semibold text-gray-800 text-center">
            {mode === "add" ? "Add Subscription" : "Edit Subscription"}
          </h2>

          { mode === "add" && <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600 font-medium">Name</label>
            <Autocomplete
              freeSolo //can type outside of sug
              options={popularSubscriptions} //sug list
              value={name}
              onInputChange={(_, newValue) => setName(newValue)} //change sug every letter
              renderInput={(params) => (
                <TextField
                  {...params} //stuff for autocomplete drop down to work
                  placeholder="Subscription Name"
                  variant="outlined"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 0,
                      fontSize: "1.125rem",
                      "& fieldset": { borderColor: "#4b5563" },
                      "&:hover fieldset": { borderColor: "#1f2937" },
                      "&.Mui-focused fieldset": { borderColor: "#1f2937" },
                    },
                  }}
                />
              )}
            />
          </div> }

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600 font-medium">
              Amount ($)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="border-2 border-gray-400 px-4 py-3 text-lg focus:border-gray-800 outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600 font-medium">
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
                  "& fieldset": { borderColor: "#4b5563" },
                  "&:hover fieldset": { borderColor: "#1f2937" },
                  "&.Mui-focused fieldset": { borderColor: "#1f2937" },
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

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600 font-medium">
              Billing Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border-2 border-gray-400 px-4 py-3 text-lg focus:border-gray-800 outline-none"
            />
          </div>
          {mode === "edit" && (
            <div className="space-y-3 pt-2 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-700">Update Preference:</p>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 text-blue-600"
                  checked={renewalOption === "all"}
                  onChange={() => setRenewalOption(renewalOption === "all" ? null : "all")}
                />
                <span className="text-gray-700">Apply to all renewals</span>
              </label>
              <label className="flex items-center space-x-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 text-blue-600"
                  checked={renewalOption === "new"}
                  onChange={() => setRenewalOption(renewalOption === "new" ? null : "new")}
                />
                <span className="text-gray-700">Apply to new renewals only</span>
              </label>
            </div>
          )}
        </DialogContent>

        <DialogActions className="px-6 pb-6 flex gap-3">
          <Button
            onClick={handleClose}
            sx={{
              flex: 1,
              borderRadius: 0,
              border: "2px solid #222d3a",
              color: "#222d3a",
              fontWeight: "bold",
              py: 1.5,
              "&:hover": {
                backgroundColor: "#f5f5f5",
                border: "2px solid #222d3a",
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
              backgroundColor: "#222d3a",
              color: "#ffffff",
              fontWeight: "bold",
              py: 1.5,
              "&:hover": { backgroundColor: "#1a222c" },
            }}
            variant="contained"
            disableElevation
          >
            SAVE
          </Button>
        </DialogActions>
      </Dialog>
      <div className="min-h-screen bg-gray-100">
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="bg-white border-4 border-gray-800 p-8">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl text-gray-800">Your Subscriptions</h1>
              <button
                className="flex items-center gap-2 border-2 border-gray-800 bg-gray-800 text-white px-6 py-3 hover:bg-gray-700"
                onClick={handleOpen("add")}
              >
                <Plus className="w-5 h-5" />
                ADD SUBSCRIPTION
              </button>
            </div>

            {/* Summary Box */}
            <div className="border-2 border-gray-400 p-6 mb-8 bg-gray-50">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <div className="text-sm text-gray-500 mb-1">
                    Total Subscriptions
                  </div>
                  <div className="text-2xl text-gray-800">{totalCount}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Monthly Cost</div>
                  <div className="text-2xl text-gray-800">
                    ${(totalMonthly || 0).toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-1">Annual Cost</div>
                  <div className="text-2xl text-gray-800">
                    ${( (totalMonthly || 0) * 12).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Subscriptions List */}
            <div className="space-y-4">
              {subs.map((subscription) => (
                <div
                  key={subscription.id}
                  className="border-2 border-gray-400 p-4 flex items-center justify-between hover:border-gray-800 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              getIconUrl(subscription.name) ??
                              "/icons/default-subscription.svg"
                            }
                            className="w-5 h-5"
                            onError={(e) =>
                              (e.currentTarget.style.display = "none")
                            }
                            alt=""
                          />
                          <div className="text-gray-800">
                            {subscription.name}
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          Next billing:{" "}
                          {dayjs.utc(subscription.nextRenewalDate).format("MMMM DD, YYYY")}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-xl text-gray-800">
                      ${subscription.amount.toFixed(2)}
                    </div>
                    <button
                      className="border-2 border-gray-400 p-2 hover:border-gray-800 hover:bg-gray-100"
                      onClick={handleOpen("edit", subscription)}
                    >
                      Edit
                    </button>
                    <button
                      className="border-2 border-gray-400 p-2 hover:border-gray-800 hover:bg-gray-100"
                      onClick={() => handleDelete(subscription.id)}
                    >
                      <X className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center text-sm text-gray-500">
              Tip: Cancel unused subscriptions to save money
            </div>
            <div className="mt-6 flex justify-center items-center gap-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="border-2 border-gray-800 px-6 py-2 disabled:border-gray-300 disabled:text-gray-400"
              >
                Previous
              </button>

              <span className="text-gray-600">
                Page {page} / {Math.max(1, Math.ceil(totalCount / pageSize))}{" "}
                {/* max 1, round nearest integer */}
              </span>

              <button
                onClick={() => hasMore && setPage((p) => p + 1)}
                disabled={!hasMore}
                className="border-2 border-gray-800 px-6 py-2 disabled:border-gray-300 disabled:text-gray-400"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
