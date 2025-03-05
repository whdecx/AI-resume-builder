import React, { useState, useEffect } from "react";
import * as Popover from "@radix-ui/react-popover";
import * as Checkbox from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";
import { Button } from "../../components/ui/button";

const allFeedback = [
  { label: "Strengthen Identities", value: "strengthen" },
  { label: "Hide Identities", value: "hide" },
  { label: "Rephrase Identities", value: "rephrase" },
  { label: "Strengthen Technical Skills", value: "technical" },
  { label: "Strengthen Interpersonal Skills", value: "interpersonal" },
];

export function FeedbackMultiSelect({ onChange, initialValues = [] }) {
  const [selectedValues, setSelectedValues] = useState(initialValues);
  const [isFirstMount, setIsFirstMount] = useState(true);

  useEffect(() => {
    if (isFirstMount) {
      setSelectedValues(initialValues);
      setIsFirstMount(false);
    }
  }, [initialValues, isFirstMount]);

  const handleToggle = (value) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((item) => item !== value)
      : [...selectedValues, value];
    
    setSelectedValues(newValues);
    
    // Pass the selected values back to the parent component
    if (onChange) {
      onChange(newValues);
    }
  };

  const displayText =
    selectedValues.length > 0
      ? allFeedback
          .filter((idObj) => selectedValues.includes(idObj.value))
          .map((idObj) => idObj.label)
          .join(", ")
      : "Choose";

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button
            variant="outline"
            className="
                w-full
                justify-between
                overflow-hidden
                text-ellipsis
                whitespace-nowrap
            "
            >
            {displayText}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          side="bottom"
          className="rounded-md border bg-white p-4 shadow-md w-64"
        >
          <div className="flex flex-col space-y-2">
            {allFeedback.map(({ label, value }) => (
              <div key={value} className="flex items-center space-x-2">
                <Checkbox.Root
                    id={value}
                    checked={selectedValues.includes(value)}
                    onCheckedChange={() => handleToggle(value)}
                    className={`
                        peer
                        h-4 w-4 shrink-0 rounded
                        border border-gray-300
                        ring-offset-white
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500

                        /* When checked, give the checkbox a colored background and border. */
                        data-[state=checked]:bg-blue-500
                        data-[state=checked]:border-blue-500
                    `}
                    >
                    <Checkbox.Indicator className="flex items-center justify-center text-white">
                        <CheckIcon className="h-3 w-3" />
                    </Checkbox.Indicator>
                </Checkbox.Root>
                <label htmlFor={value} className="text-sm">
                  {label}
                </label>
              </div>
            ))}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
