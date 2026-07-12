function Hero() {
  return (
    <div className="h-screen bg-gray-100 flex flex-col justify-center items-center">

      <h1 className="text-5xl font-bold text-blue-700">
        Smart Hostel Complaint &
        Maintenance System
      </h1>

      <p className="text-xl mt-6 text-gray-700">
        Report complaints, upload images,
        track progress and let AI categorize issues.
      </p>

      <button className="bg-blue-600 text-white px-6 py-3 rounded-lg mt-8">
        Get Started
      </button>

    </div>
  );
}

export default Hero;