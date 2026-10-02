"use client";
import { useId, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./motion/select";

type Props = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
};
export function SelectField({
  label,
  value,
  onValueChange,
  options,
  disabled,
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div
      className="form-field"
      style={{ position: "relative", zIndex: open ? 40 : 0 }}
    >
      <span id={id}>{label}</span>
      <Select
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        onOpenChange={setOpen}
      >
        <SelectTrigger aria-labelledby={id}>
          <span className="sr-only">{label}</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="[&>div]:max-h-64 [&>div]:overflow-y-auto">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
