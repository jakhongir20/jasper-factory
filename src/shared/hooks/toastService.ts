import { message } from "antd";

type ToastType = "success" | "error" | "warning";

export function showGlobalToast(text: string | unknown, type: ToastType) {
  const messageText = typeof text === "string" ? text : "Xatolik yuz berdi";
  message[type](messageText);
}
