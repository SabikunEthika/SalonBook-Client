import Link from "next/link";
import { FaClock } from "react-icons/fa";
import { formatPrice } from "@/lib/format";
import SafeImage from "@/components/SafeImage";

export default function ServiceCard({ service }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition hover:shadow-md">
      <SafeImage
        src={service.image}
        alt={service.serviceName}
        className="h-48 w-full object-cover"
      />
      <div className="flex flex-1 flex-col p-5">
        <span className="w-fit rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
          {service.category}
        </span>
        <h3 className="mt-3 text-lg font-semibold">{service.serviceName}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-gray-600">
          {service.description}
        </p>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-lg font-bold text-rose-700">
            {formatPrice(service.price)}
          </span>
          <span className="flex items-center gap-1 text-gray-500">
            <FaClock /> {service.duration} min
          </span>
        </div>
        <Link
          href={`/services/${service._id}`}
          className="mt-5 rounded-lg bg-rose-600 py-2 text-center font-semibold text-white hover:bg-rose-700"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
