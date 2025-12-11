import { useEffect } from "react";
import checkIcon from "../assets/check.png";
import infoIcon from "../assets/info.png";
import dangerIcon from "../assets/danger.png";

interface ToastProps {
  id: number;
  type: "success" | "danger" | "info";
  msg: string;
  duration?: number;
  onClose: (id: number) => void;
}

export function Toast({ id, type, msg, duration = 3000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const bgColor =
    type === "success" ? "bg-green-600" :
    type === "danger" ? "bg-red-600" :
    "bg-blue-600";

  const icon =
    type === "success" ? checkIcon :
    type === "danger" ? dangerIcon :
    infoIcon;

  return (
    <div
      className={`flex items-center gap-2 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg`}
    >
      <img src={icon} alt={type} className="w-5 h-5" />
      <span>{msg}</span>
    </div>
  );
}
