import { readSession } from "./userSession";

// A signed-in visitor should not retype what SSF already knows. Forms seed
// themselves from the session, and the email is what links the new record to
// the account on the server, so prefilling also does the linking.
export function accountContact() {
  const user = readSession() || {};
  const rawPhone = String(user.phone || "").replace(/\D/g, "");
  return {
    fullName: String(user.fullName || user.name || "").trim(),
    email: String(user.email || "").trim(),
    phone: rawPhone.length === 12 && rawPhone.startsWith("91") ? rawPhone.slice(2) : rawPhone,
  };
}
