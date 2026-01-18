import { message } from "antd";

export const useToast = () => {
  const toast = (
    title: string,
    type: "success" | "error" | "warning",
  ) => {
    message[type](title);
  };

  return { toast };
};
