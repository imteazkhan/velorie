import { PageHead, Prose } from "@/components/pages/bits";
export const metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };
export default function Page() {
  return (<><PageHead lines={["Privacy Policy"]} intro="This describes how the prototype behaves today. It is not legal advice, and needs a lawyer's review before launch." /><Prose sections={[
    { h: "What is stored", p: ["Your bag, wishlist, currency, profile, address and prototype orders are saved in this browser's local storage. They are not sent to a VELORIÉ database."] },
    { h: "Forms", p: ["The newsletter and contact forms send what you type to this site's server to check the format. It is not saved or forwarded."] },
    { h: "Payments", p: ["In demo mode, card fields accept only a published test number and stay on the page.", "If Stripe test mode is switched on, card fields are hosted by Stripe. We never receive or store card numbers or security codes."] },
    { h: "Cookies and tracking", p: ["This site sets no advertising or analytics cookies. Stripe may set its own when its test mode is active."] },
    { h: "Deleting your data", p: ["Clear this site's data in your browser settings, and everything listed above is gone."] },
  ]} /></>);
}
