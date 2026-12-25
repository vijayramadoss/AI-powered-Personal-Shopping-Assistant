// The few line icons the header and cards use.
function Icon({ className = "size-5", fill = "none", children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (props) => (
  <Icon {...props}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);

export const UserIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4 4.500-6 8-6s7 2 8 6" />
  </Icon>
);

export const HeartIcon = (props) => (
  <Icon {...props}>
    <path d="M12 20S4 15.200 4 9.500A4.500 4.500 0 0 1 12 6.700 4.500 4.500 0 0 1 20 9.500C20 15.200 12 20 12 20Z" />
  </Icon>
);

export const CartIcon = (props) => (
  <Icon {...props}>
    <path d="M3 4h2.500l2.200 11h10.600L21 7H6.200" />
    <circle cx="9" cy="19.500" r="1.200" />
    <circle cx="17" cy="19.500" r="1.200" />
  </Icon>
);
