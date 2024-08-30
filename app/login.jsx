import Login from "../components/Login";
import { getKreativeIdToken, removeKreativeIdToken } from "../utils/async-storage";
import { useEffect } from "react";

export default function LoginPage() {
  useEffect(() => {
    getKreativeIdToken().then((token) => {
      if (token) {
        removeKreativeIdToken();
      }
    });
  }, []);

  return <Login />;
}
