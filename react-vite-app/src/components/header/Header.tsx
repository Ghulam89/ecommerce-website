import logo from "../../images/logo.png";
import cartIcon from "../../images/cartIcon.png";
import { SlLocationPin } from "react-icons/sl";
import { HiOutlineSearch } from "react-icons/hi";
import { BiCaretDown } from "react-icons/bi";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { stateProps } from "../../type";
import { removeUser } from "@/store/nextSlice";
import { removeToken } from "@/utils/api";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { productData, favoriteData, userInfo } = useSelector((state: stateProps) => state.next);
  const { settings, assetUrl } = useSiteSettings();
  const logoUrl = settings?.logo ? assetUrl(settings.logo) : logo;
  const deliveryLabel = settings?.staticContent?.deliveryLabel ?? "Delivery to";
  const deliveryPlace = settings?.staticContent?.deliveryPlace ?? "USA";

  const handleLogout = () => {
    removeToken();
    dispatch(removeUser());
    navigate('/');
  };
  


  
  return (
    <div className="w-full h-20 bg-white text-gray-900 sticky top-0 z-50 border-b border-gray-200 shadow-sm font-sans">
      <div className="w-full h-full max-w-8xl mx-auto flex items-center gap-4 px-4">
        {/* LEFT: logo */}
        <Link
          to="/"
          className="flex items-center justify-start h-[70%] px-2 border border-transparent hover:border-gray-300 rounded-lg cursor-pointer transition-colors"
        >
          <img className="w-32 object-contain mt-1" src={logoUrl} alt="logo" />
        </Link>

        {/* CENTER: delivery + search */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* delivery */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-200 text-xs">
            <SlLocationPin className="text-indigo-500" />
            <div className="leading-tight">
              <p className="text-gray-500 font-medium">{deliveryLabel}</p>
              <p className="text-gray-900 font-semibold uppercase tracking-wide text-[11px]">
                {deliveryPlace}
              </p>
            </div>
          </div>

          {/* search */}
          <div className="flex-1 h-11 relative hidden xl:flex items-center min-w-[220px]">
            <input
              className="w-full h-full rounded-full pl-4 pr-12 text-sm md:text-base text-gray-900 placeholder:text-gray-400 bg-gray-50 border border-gray-200 outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-400/70 transition-colors"
              type="search"
              placeholder="Search products, brands and more"
            />
            <button
              type="button"
              className="w-10 h-10 md:w-11 md:h-11 bg-indigo-600 text-white text-xl flex items-center justify-center absolute right-1 top-1 rounded-full shadow-sm hover:bg-indigo-500 transition-colors"
            >
              <HiOutlineSearch />
            </button>
          </div>
        </div>

        {/* RIGHT: user / wallet / favorites / cart */}
        <div className="flex items-center gap-3 ml-auto text-xs">
          {/* sign in / user */}
          {userInfo ? (
            <Link
              to="/wallet"
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              {userInfo?.image && (
                <img
                  src={userInfo.image}
                  className="h-8 w-8 rounded-full object-cover"
                  alt={userInfo.name}
                />
              )}
              <div className="flex flex-col justify-between">
                <p className="text-gray-900 text-[13px] font-semibold leading-tight">
                  {userInfo.name}
                </p>
                <p className="text-[11px] text-gray-500 leading-tight">
                  {userInfo?.email}
                </p>
              </div>
            </Link>
          ) : (
            <Link
              to="/login"
              className="flex flex-col justify-center px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              <p className="text-[11px] text-gray-500">Welcome</p>
              <p className="text-gray-900 text-[13px] font-semibold flex items-center gap-1 leading-tight">
                Sign in / Register
                <BiCaretDown className="text-gray-400" />
              </p>
            </Link>
          )}

          {/* Wallet / Favorites */}
          {userInfo ? (
            <Link
              to="/wallet"
              className="hidden md:flex flex-col justify-center px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              <span className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">
                Wallet
              </span>
              <span className="text-[13px] text-gray-900 font-semibold">Balance</span>
            </Link>
          ) : (
            <div className="hidden md:flex flex-col justify-center px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors relative">
              <span className="text-[11px] uppercase tracking-wide text-gray-500 font-medium">
                Saved
              </span>
              <span className="text-[13px] text-gray-900 font-semibold">Favorites</span>
              {favoriteData.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px] font-semibold">
                  {favoriteData.length}
                </span>
              )}
            </div>
          )}

          {/* cart */}
          <Link
            to="/cart"
            className="flex items-center px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors relative"
          >
            <img className="w-auto h-6 object-contain invert" src={cartIcon} alt="cart" />
            <p className="text-[13px] text-gray-900 font-semibold ml-1 leading-tight">Cart</p>
            {productData && productData.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px] font-semibold">
                {productData.length}
              </span>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Header;
