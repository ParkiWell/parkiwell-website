"use client";

import { useState, type ReactNode } from "react";
import { Choice } from "@/components/choice";
import { Crop } from "@/components/crop";
import { Layers } from "@/components/layers";
import { pictures } from "@/lib/pictures";

/** What Home leads with, for three of the choices that the app offers. */
const leads = [
  {
    name: "Medications",
    picture: pictures["first-medications"],
    alt: "Home with medications first. Below the next dose are the doses left today, the dose history, and medication reminders.",
  },
  {
    name: "Symptoms",
    picture: pictures["first-symptoms"],
    alt: "Home with symptoms first. Below the next dose are six symptoms to log and a link to the symptom history.",
  },
  {
    name: "Speech",
    picture: pictures["first-speech"],
    alt: "Home with speech first. Below the next dose are the next speech video and this week’s speech goal.",
  },
] as const;

/** Home in the app, in the order that the visitor chooses. */
export function Priorities({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState(0);
  return (
    <div className="lead-with">
      <div className="lead-with__window">
        <Layers
          current={String(chosen)}
          picture={(index) => {
            const { picture, alt } = leads[Number(index)];
            return <Crop picture={picture} alt={alt} />;
          }}
        />
      </div>
      <div className="lead-with__copy">
        {children}
        <p className="invite">Choose one to see how Home changes.</p>
        <Choice
          label="What Home shows first"
          look="rows"
          options={leads}
          chosen={chosen}
          onChoose={setChosen}
        />
      </div>
    </div>
  );
}
