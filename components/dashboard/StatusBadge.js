const styles = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  cancelled: "bg-red-100 text-red-800",
  paid: "bg-green-100 text-green-800",
  unpaid: "bg-gray-100 text-gray-700",
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-200 text-gray-700",
  blocked: "bg-red-100 text-red-800",
  failed: "bg-red-100 text-red-800",
};

export default function StatusBadge({ value }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[value] || "bg-gray-100 text-gray-700"
      }`}
    >
      {value}
    </span>
  );
}