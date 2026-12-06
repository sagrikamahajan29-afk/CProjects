
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function TestConnection() {
  const [message, setMessage] = useState("Checking connection...");

  useEffect(() => {
    async function checkConnection() {
      const { data, error } = await supabase
        .from("connection_test")
        .select("*");

      if (error) {
        setMessage("Connection failed: " + error.message);
      } else {
        setMessage(
          "Connected successfully! Records found: " + data.length
        );
      }
    }

    checkConnection();
  }, []);

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Supabase Connection Test</h1>
      <p>{message}</p>
    </main>
  );
}
