import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import Toast from "../components/common/Toast";

interface ToastContextValue {
  showToast: (message: string) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

interface ToastProviderProps {
  children: ReactNode;
}

const TOAST_DURATION = 3000;

export function ToastProvider({ children }: ToastProviderProps) {
  const [message, setMessage] = useState("");

  const showToast = useCallback((newMessage: string) => {
    setMessage(newMessage);
  }, []);

  const hideToast = useCallback(() => {
    setMessage("");
  }, []);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setMessage("");
    }, TOAST_DURATION);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [message]);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}

      <Toast message={message} onClose={hideToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider");
  }

  return context;
}
