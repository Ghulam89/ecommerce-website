import React, { useState, useEffect, useRef } from 'react';
import { LuMenu } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { stateProps } from '../../type';
import { removeUser } from '@/store/nextSlice';
import { categoriesAPI } from '@/utils/api';

type SubCategory = { _id: string; name: string; slug: string };
type Category = {
  _id: string;
  name: string;
  slug: string;
  subCategories?: SubCategory[];
};

const BottomHeader = () => {
  const { userInfo } = useSelector((state: stateProps) => state.next);
  const dispatch = useDispatch();
  const [categories, setCategories] = useState<Category[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    categoriesAPI
      .getAll()
      .then((data: Category[]) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const clearTimer = () => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearTimer();
    leaveTimerRef.current = setTimeout(() => setHoveredId(null), 150);
  };

  const handleSignOut = () => {
    dispatch(removeUser());
  };

  return (
    <div className="w-full h-11 bg-gray-50 text-[13px] text-gray-800 px-4 flex items-center gap-2 flex-wrap relative border-b border-gray-200 font-sans">
      {/* Left: Menu */}
      <button
        type="button"
        className="flex items-center gap-2 border border-gray-200 h-8 px-3 rounded-full bg-white hover:bg-gray-100 cursor-pointer duration-200 shadow-sm"
      >
        <LuMenu className="text-lg" />
        <span className="font-medium">Menu</span>
      </button>

      {/* Center: category pills */}
      <div className="flex items-center gap-1 overflow-x-auto flex-1">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="relative flex items-center h-8"
            onMouseEnter={() => {
              clearTimer();
              setHoveredId(cat._id);
            }}
            onMouseLeave={scheduleClose}
          >
            <Link
              to={`/?category=${cat._id}`}
              className="hidden md:inline-flex items-center h-8 px-3 rounded-full text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer duration-200 font-medium"
            >
              {cat.name}
            </Link>

            {hoveredId === cat._id && cat.subCategories && cat.subCategories.length > 0 && (
              <div
                className="absolute left-0 top-full pt-2 z-50 min-w-[200px]"
                onMouseEnter={() => {
                  clearTimer();
                  setHoveredId(cat._id);
                }}
                onMouseLeave={scheduleClose}
              >
                <div className="bg-white text-gray-900 shadow-xl rounded-md border border-gray-200 py-2">
                  {cat.subCategories.map((sub) => (
                    <Link
                      key={sub._id}
                      to={`/?category=${cat._id}&subCategory=${sub.slug}`}
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Right: Sign out */}
      {userInfo && (
        <button
          type="button"
          onClick={handleSignOut}
          className="hidden md:inline-flex items-center h-8 px-4 ml-auto border border-transparent rounded-full bg-white text-red-500 hover:border-red-400 hover:bg-red-50 duration-200 font-semibold"
        >
          Sign Out
        </button>
      )}
    </div>
  );
};

export default BottomHeader;
