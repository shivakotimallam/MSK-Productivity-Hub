import { X } from "lucide-react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
};

export default function AddTaskModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white w-[500px] rounded-2xl shadow-xl">

        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="text-2xl font-bold">
            Add New Task
          </h2>

          <button onClick={onClose}>
            <X />
          </button>
        </div>

        <div className="p-5 space-y-5">

          <input
            placeholder="Task Title"
            className="w-full border rounded-xl p-3"
          />

          <textarea
            placeholder="Description"
            rows={4}
            className="w-full border rounded-xl p-3"
          />

          <select className="w-full border rounded-xl p-3">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <input
            type="date"
            className="w-full border rounded-xl p-3"
          />

        </div>

        <div className="p-5 border-t flex justify-end gap-3">

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl border"
          >
            Cancel
          </button>

          <button className="px-5 py-2 rounded-xl bg-blue-600 text-white">
            Save Task
          </button>

        </div>

      </div>
    </div>
  );
}