import React from 'react';
import { MapPin, Tractor } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const formatRate = value => {
    if (value === null || value === undefined || String(value).trim() === '') return 'Ask owner';
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? `₹${amount.toLocaleString('en-IN')}` : 'Ask owner';
};

const EquipmentCard = ({ equipment }) => {
    const navigate = useNavigate();

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e1e5dc] bg-[#fffdf8] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#cddac6] hover:shadow-lg">
            <div className="relative h-48 w-full overflow-hidden bg-[#e8eadf] sm:h-52">
                <img
                    src={equipment.imageUrl}
                    alt={equipment.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
                <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-lg bg-[#fffdf8]/95 px-3 py-1.5 text-xs font-extrabold text-[#31563a] shadow-sm">
                    {equipment.category}
                </span>
                {equipment.hasOperator && (
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-[#214b32] px-2.5 py-1.5 text-xs font-bold text-white shadow-sm">
                        <Tractor aria-hidden="true" size={14} /> Operator available
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h2 className="line-clamp-2 min-h-14 text-lg font-extrabold leading-7 text-[#26392b]" title={equipment.name}>{equipment.name}</h2>
                <p className="mt-1 flex min-h-6 items-center gap-1.5 text-sm font-medium text-[#687466]">
                    <MapPin aria-hidden="true" size={16} className="shrink-0 text-[#71866c]" />
                    <span className="truncate">{equipment.location || 'Location not listed'}</span>
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-[#e5e8df] bg-[#f4f6f0] p-3">
                        <p className="text-xs font-bold text-[#71806f]">Per hour</p>
                        <p className="mt-1 break-words text-base font-black text-[#2b5f3b]">{formatRate(equipment.pricePerHour)}</p>
                    </div>
                    <div className="rounded-xl border border-[#e5e8df] bg-[#f4f6f0] p-3">
                        <p className="text-xs font-bold text-[#71806f]">Per day</p>
                        <p className="mt-1 break-words text-base font-black text-[#2b5f3b]">{formatRate(equipment.pricePerDay)}</p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => navigate(`/farmer/equipment/${equipment.id}`)}
                    className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#eaf1e5] px-4 font-extrabold text-[#2b5f3b] transition hover:bg-[#dcead5] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c9ddc2]"
                >
                    View machine details
                </button>
            </div>
        </article>
    );
};

export default EquipmentCard;
