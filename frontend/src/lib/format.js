const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => rupees.format(value);

const day = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });

export const formatDate = (value) => day.format(new Date(value));
