import React, { useState } from "react";
import Link from "next/link";
import {
  FaBed,
  FaBath,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import type { SubProperty } from "@/types/property";
import { formatPrice } from "@/utils/priceFormatter";

interface Props {
  subProperties: SubProperty[];
  propertyId: number;
  onPreviewImage: (img: string) => void;
  parentListingStatus?: string;
}

const SubPropertiesSection: React.FC<Props> = ({
  subProperties,
  propertyId,
  onPreviewImage,
  parentListingStatus,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const totalItems = subProperties?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentSubProperties =
    subProperties?.slice(startIndex, endIndex) || [];

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const nextPage = () => {
    if (currentPage < totalPages) goToPage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) goToPage(currentPage - 1);
  };

  const getDefaultImage = () => "/default-property.jpg";

  return (
    <div id="sub-properties-section">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sub-Properties</h2>
          {totalItems > 0 && (
            <p className="text-gray-600 mt-1">
              Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of{" "}
              {totalItems} sub-properties
            </p>
          )}
        </div>

        <Link href={`/properties/${propertyId}/add-sub`}>
          <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center gap-2 shadow-sm transition-colors">
            + Add Sub-Property
          </button>
        </Link>
      </div>

      {/* Empty State */}
      {!subProperties.length ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <p className="text-gray-500 text-lg">
            No sub-properties available.
          </p>
          <Link href={`/properties/${propertyId}/add-sub`}>
            <button className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
              + Add Your First Sub-Property
            </button>
          </Link>
        </div>
      ) : (
        <>
          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {currentSubProperties.map((sub) => (
              <Link
                key={sub.sid}
                href={`/properties/${propertyId}/sub/${sub.sid}`}
                className="group block rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                {/* Image */}
                <div className="relative h-48">
                  <img
                    src={
                      sub.images && sub.images.length > 0
                        ? sub.images[0]
                        : getDefaultImage()
                    }
                    alt={sub.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        getDefaultImage();
                    }}
                  />

                  <div className="absolute top-3 right-3 flex flex-col gap-2">
                    {sub.price && (
                      <div className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-bold shadow">
                        {formatPrice(sub.price)}
                      </div>
                    )}
                    {sub.listingStatus?.toLowerCase() === "sold" && (
                      <div className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-bold shadow">
                        SOLD
                      </div>
                    )}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2 group-hover:text-orange-600 transition-colors">
                    {sub.name}
                  </h3>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {sub.description}
                  </p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2">
                    {/* Bedrooms */}
                    {sub.bedrooms ? (
                      typeof sub.bedrooms === "number" &&
                      sub.bedrooms > 0 ? (
                        <div className="flex items-center text-sm bg-orange-50 text-orange-700 px-2.5 py-1 rounded-full">
                          <FaBed className="mr-1 text-orange-500" />
                          <span>
                            {sub.bedrooms} bed
                            {sub.bedrooms !== 1 ? "s" : ""}
                          </span>
                        </div>
                      ) : Array.isArray(sub.bedrooms) &&
                        sub.bedrooms.some((b: any) => b.count > 0) ? (
                        <div className="flex items-center text-sm bg-orange-50 text-orange-700 px-2.5 py-1 rounded-full">
                          <FaBed className="mr-1 text-orange-500" />
                          <span>
                            {sub.bedrooms
                              .filter((b: any) => b.count > 0)
                              .map(
                                (b: any) => `${b.count} ${b.type}`
                              )
                              .join(", ")}
                          </span>
                        </div>
                      ) : null
                    ) : null}

                    {/* Bathrooms */}
                    {sub.bathrooms ? (
                      typeof sub.bathrooms === "number" &&
                      sub.bathrooms > 0 ? (
                        <div className="flex items-center text-sm bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                          <FaBath className="mr-1 text-blue-500" />
                          <span>
                            {sub.bathrooms} bath
                            {sub.bathrooms !== 1 ? "s" : ""}
                          </span>
                        </div>
                      ) : Array.isArray(sub.bathrooms) &&
                        sub.bathrooms.some((b: any) => b.count > 0) ? (
                        <div className="flex items-center text-sm bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full">
                          <FaBath className="mr-1 text-blue-500" />
                          <span>
                            {sub.bathrooms
                              .filter((b: any) => b.count > 0)
                              .map(
                                (b: any) => `${b.count} ${b.type}`
                              )
                              .join(", ")}
                          </span>
                        </div>
                      ) : null
                    ) : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50 p-4 rounded-xl">
              <div className="text-sm text-gray-600">
                Page <span className="font-semibold">{currentPage}</span>{" "}
                of <span className="font-semibold">{totalPages}</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={prevPage}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm bg-white border rounded-lg disabled:opacity-50"
                >
                  <FaChevronLeft className="inline mr-2" />
                  Previous
                </button>

                <button
                  onClick={nextPage}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm bg-white border rounded-lg disabled:opacity-50"
                >
                  Next
                  <FaChevronRight className="inline ml-2" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SubPropertiesSection;
