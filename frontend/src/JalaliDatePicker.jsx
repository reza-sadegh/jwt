import { useEffect } from "react";
import "@majidh1/jalalidatepicker";
import "@majidh1/jalalidatepicker/dist/jalalidatepicker.min.css";

let pickerInitialized = false;

export default function JalaliDatePicker({ value, onChange, name = "hire_date" }) {
  useEffect(() => {
    if (!pickerInitialized && window.jalaliDatepicker) {
      window.jalaliDatepicker.startWatch({
        selector: "input[data-jdp]",
        persianDigits: false,
        date: true,
        time: false,
        showTodayBtn: true,
        showEmptyBtn: true
      });
      pickerInitialized = true;
    }
  }, []);

  return (
    <input
      type="text"
      name={name}
      data-jdp
      autoComplete="off"
      placeholder="YYYY/MM/DD"
      value={value || ""}
      onChange={event => onChange(event.target.value)}
      aria-label="Hire date in Jalali calendar"
    />
  );
}
