export default function FormInput({
  type = "text",
  placeholder,
  value,
  onChange,
  error,
}) {
  return (
    <div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`w-full p-3 border rounded-lg focus:outline-none transition 
        ${
          error
            ? "border-red-400 focus:ring-2 focus:ring-red-400"
            : "border-gray-300 focus:ring-2 focus:ring-green-500"
        }`}
      />
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}