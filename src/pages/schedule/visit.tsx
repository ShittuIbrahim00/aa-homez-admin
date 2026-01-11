import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useScheduler } from "@/context/scheduler";
import { _getSchedule } from "@/hooks/schedule.hooks";
import Spinner from "@/components/Custom/Spinner";
import { toastError } from "@/utils/toastMsg";

interface Schedule {
  scid: number;
  uid: number;
  aid: number;
  sid: number | null;
  pid: number | null;
  clientName: string;
  clientPhone: string;
  title: string;
  date: string;
  time: string;
  start: string;
  end: string;
  status: string;
  type: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  Agent?: { fullName?: string; phone?: string; rank?: string; avatar?: string };
  Property?: { name?: string; image?: string; mapLink?: string };
  SubProperty?: { name?: string; mapLink?: string };
}

const VisitPage = () => {
  const router = useRouter();
  const { refreshPendingCount } = useScheduler();
  const { id } = router.query;
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSchedule = async () => {
      if (!id) return;

      try {
        const scheduleId = Number(id);
        if (isNaN(scheduleId)) {
          setError("Invalid schedule ID");
          setLoading(false);
          return;
        }

        const data = await _getSchedule(scheduleId);
        if (data) {
          setSchedule(data);
        } else {
          setError("Schedule not found");
        }
      } catch (err) {
        console.error("Error fetching schedule:", err);
        setError("Failed to fetch schedule details");
        toastError("Failed to load schedule");
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, [id, refreshPendingCount]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !schedule) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600">Error</h2>
          <p className="text-gray-600">{error || "Schedule not found"}</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto bg-gray-50 min-h-screen">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
        >
          ← Back to Schedule
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Visit Details</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Client Name</h3>
              <p className="text-lg">{schedule.clientName}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">
                Client Phone
              </h3>
              <p className="text-lg">{schedule.clientPhone}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Visit Date</h3>
              <p className="text-lg">
                {new Date(schedule.date).toLocaleDateString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Time</h3>
              <p className="text-lg">
                {new Date(`2000-01-01T${schedule.time}`).toLocaleTimeString(
                  [],
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Status</h3>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  schedule.status.toLowerCase() === "approved"
                    ? "bg-green-100 text-green-800"
                    : schedule.status.toLowerCase() === "pending"
                    ? "bg-yellow-100 text-yellow-800"
                    : schedule.status.toLowerCase() === "declined"
                    ? "bg-red-100 text-red-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {schedule.status.charAt(0).toUpperCase() +
                  schedule.status.slice(1)}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Property</h3>
              <p className="text-lg">{schedule.Property?.name || "N/A"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">
                Sub-Property
              </h3>
              <p className="text-lg">{schedule.SubProperty?.name || "N/A"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">
                Assigned Agent
              </h3>
              <p className="text-lg">{schedule.Agent?.fullName || "N/A"}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Created At</h3>
              <p className="text-lg">
                {new Date(schedule.createdAt).toLocaleString()}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500">Visit Type</h3>
              <p className="text-lg">{schedule.type || "N/A"}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex space-x-4">
          <button
            onClick={() => {
              /* Add approve functionality */
            }}
            disabled={schedule.status.toLowerCase() !== "pending"}
            className={`px-4 py-2 rounded ${
              schedule.status.toLowerCase() === "pending"
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            Approve Visit
          </button>

          <button
            onClick={() => {
              /* Add decline functionality */
            }}
            disabled={schedule.status.toLowerCase() !== "pending"}
            className={`px-4 py-2 rounded ${
              schedule.status.toLowerCase() === "pending"
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            Decline Visit
          </button>
        </div>
      </div>
    </div>
  );
};

export default VisitPage;
