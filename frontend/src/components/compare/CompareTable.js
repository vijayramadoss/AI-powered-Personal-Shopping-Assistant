import Image from "next/image";
import Link from "next/link";

// On a narrow screen the table scrolls sideways and the labels stay in place.
export default function CompareTable({ products, rows, onRemove }) {
  const marked = rows.some((row) => row.best.includes(true));

  return (
    <>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-left text-sm" style={{ minWidth: `${7 + products.length * 9}rem` }}>
          <thead>
            <tr className="align-top">
              <td className="sticky left-0 w-28 bg-white sm:w-44" />
              {products.map((product) => (
                <th key={product.slug} scope="col" className="px-3 pb-3 font-normal">
                  <Image
                    src={product.image}
                    alt=""
                    width={160}
                    height={128}
                    className="h-auto w-full max-w-40 rounded-md border border-line"
                  />
                  <Link href={`/products/${product.slug}`} className="mt-2 block font-medium hover:text-accent hover:underline">
                    {product.name}
                  </Link>
                  <button type="button" onClick={() => onRemove(product.slug)} className="cursor-pointer text-muted underline">
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-line align-top">
                <th scope="row" className="sticky left-0 bg-white py-2.5 pr-3 font-normal text-muted">
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td key={products[index].slug} className={`px-3 py-2.5 ${row.best[index] ? "font-semibold" : ""}`}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {marked && <p className="mt-2 text-xs text-muted">Bold marks the better figure.</p>}
    </>
  );
}
