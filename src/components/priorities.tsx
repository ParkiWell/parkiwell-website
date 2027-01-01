"use client";

import { useState, type ReactNode } from "react";
import { Choice } from "@/components/choice";
import { Crop } from "@/components/crop";
import { Layers } from "@/components/layers";
import { pictures } from "@/lib/pictures";

/** The four areas in the app, and what Home shows below the next dose for each. */
const leads = [
  {
    name: "Medications",
    picture: pictures["focus-medications"],
    alt: "Home with medications near the top. Below the next dose are the doses scheduled for later today and links to the dose history and medication reminders.",
  },
  {
    name: "Symptoms",
    picture: pictures["focus-symptoms"],
    alt: "Home with symptoms near the top. Below the next dose are buttons for logging common symptoms and a link to the symptom history.",
  },
  {
    name: "Movement",
    picture: pictures["focus-movement"],
    alt: "Home with movement near the top. Below the next dose are a suggested Motion Coach exercise and this week’s movement goal.",
  },
  {
    name: "Speech",
    picture: pictures["focus-speech"],
    alt: "Home with speech near the top. Below the next dose are a suggested speech video and this week’s speech goal.",
  },
] as const;

const all = leads.map((_, index) => String(index));

/** The top of Home for the area that the visitor chooses. */
export function Priorities({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState(0);
  /** Whether the visitor has come to the choices. */
  const [near, setNear] = useState(false);
  return (
    <div id="home-order" className="lead-with">
      <div className="lead-with__copy">{children}</div>
      <div
        className="lead-with__choice"
        onPointerEnter={() => setNear(true)}
        onFocus={() => setNear(true)}
      >
        <Choice
          label="What would you like to see first on Home?"
          isLabelShown
          look="rows"
          options={leads}
          chosen={chosen}
          onChoose={setChosen}
        />
      </div>
      <div className="lead-with__window">
        <Layers
          current={String(chosen)}
          ahead={near ? all : undefined}
          picture={(index) => {
            const { picture, alt } = leads[Number(index)];
            return <Crop picture={picture} alt={alt} />;
          }}
        />
      </div>
    </div>
  );
}
