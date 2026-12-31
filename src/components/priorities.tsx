"use client";

import { useState, type ReactNode } from "react";
import { Choice } from "@/components/choice";
import { Crop } from "@/components/crop";
import { Layers } from "@/components/layers";
import { pictures } from "@/lib/pictures";

/** The four areas in the app, and what Home shows below the next dose. */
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
    name: "Movement",
    picture: pictures["first-movement"],
    alt: "Home with movement first. Below the next dose are a Motion Coach exercise and this week’s movement goal.",
  },
  {
    name: "Speech",
    picture: pictures["first-speech"],
    alt: "Home with speech first. Below the next dose are the next speech video and this week’s speech goal.",
  },
] as const;

const all = leads.map((_, index) => String(index));

/** The top of Home, in the order that the visitor chooses. */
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
        <p className="lead-with__label" aria-hidden="true">
          What comes first
        </p>
        <Choice
          label="What appears first on Home"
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
