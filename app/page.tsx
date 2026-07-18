import type { Metadata } from "next";
import { BookingExperience } from "./BookingExperience";

export const metadata: Metadata = {
  title: "Nail&Design Studio | Nail Designer em Jataí",
  description: "Alongamento, manutenção, esmaltação em gel, manicure e pedicure com acabamento natural e atendimento com hora marcada em Jataí-GO.",
};

export default function Home() {
  return <BookingExperience />;
}
