import { PageHead, Prose } from "@/components/pages/bits";
export const metadata = { title: "Shipping and Returns", description: "Delivery times, costs and how to send something back.", alternates: { canonical: "/shipping-returns" } };
export default function Page() {
  return (<><PageHead lines={["Shipping", "and returns"]} intro="Sample policy for the prototype. The final terms will be set by the brand." /><Prose sections={[
    { h: "Standard delivery", p: ["3 to 5 business days, for $8.00. Free on orders over $120 after any discount."] }, { h: "Express delivery", p: ["1 to 2 business days, for $18.00."] },
    { h: "Returns", p: ["Send back unopened products within 30 days of delivery for a full refund.", "For hygiene reasons, opened products can only be returned if they are faulty."] }, { h: "Something arrived damaged", p: ["Write to us within 7 days with your order number and a photograph, and we will replace it."] },
  ]} /></>);
}
