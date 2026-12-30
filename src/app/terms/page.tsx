import { PageHead, Prose } from "@/components/pages/bits";
export const metadata = { title: "Terms and Conditions", alternates: { canonical: "/terms" } };
export default function Page() {
  return (<><PageHead lines={["Terms and", "Conditions"]} intro="Placeholder terms for the prototype. Final terms need legal review before launch." /><Prose sections={[
    { h: "A prototype store", p: ["VELORIÉ is shown here as a design prototype. Orders are not fulfilled and no payment is taken."] },
    { h: "Products and prices", p: ["Products, prices, ingredients and benefits are illustrative. They are not medical advice or verified claims."] },
    { h: "Reviews", p: ["All testimonials and reviews are samples written for layout, and are labelled as such."] },
    { h: "Discount codes", p: ["One code can be used per order. Codes have no cash value."] },
  ]} /></>);
}
