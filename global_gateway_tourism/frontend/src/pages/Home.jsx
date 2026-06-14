import React from 'react';
import { ArrowRight, MapPin, Calendar, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Home = () => {
  return (
    <div className="bg-white">
      <Navbar />
      {/* Hero Section */}
      <div className="relative bg-gray-900">
        <div className="absolute inset-0">
          <img
            className="w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
            alt="Travel background"
          />
          <div className="absolute inset-0 bg-gray-900 opacity-60 mix-blend-multiply"></div>
        </div>
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Discover Your Next Adventure
          </h1>
          <p className="mt-6 text-xl text-gray-300 max-w-3xl">
            Global Gateway Tourism offers exclusive, curated travel experiences to the world's most breathtaking destinations.
          </p>
          <div className="mt-10 flex gap-4">
            <Link to="/tours" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700">
              Browse Tours
              <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Section */}
      <div className="py-16 bg-gray-50 overflow-hidden lg:py-24">
        <div className="relative max-w-xl mx-auto px-4 sm:px-6 lg:px-8 lg:max-w-7xl">
          <div className="relative">
            <h2 className="text-center text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Why Choose Global Gateway?
            </h2>
          </div>

          <div className="relative mt-12 lg:mt-24 lg:grid lg:grid-cols-3 lg:gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600">
                <MapPin className="h-8 w-8" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">Exotic Destinations</h3>
              <p className="mt-2 text-base text-gray-500">Travel to hand-picked locations that guarantee awe and wonder.</p>
            </div>

            <div className="flex flex-col items-center text-center mt-10 lg:mt-0">
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">Flexible Bookings</h3>
              <p className="mt-2 text-base text-gray-500">Easy cancellation and dynamic date choices for your peace of mind.</p>
            </div>

            <div className="flex flex-col items-center text-center mt-10 lg:mt-0">
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="mt-6 text-xl font-bold text-gray-900">Expert Guides</h3>
              <p className="mt-2 text-base text-gray-500">Learn from locals and seasoned professionals on every tour.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
