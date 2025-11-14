import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RiCelsiusFill, RiFahrenheitFill } from 'react-icons/ri';
import {
  TbMapSearch,
  TbMoon,
  TbSearch,
  TbSun,
  TbVolume,
  TbVolumeOff,
} from 'react-icons/tb';
import DetailsCard from './components/DetailsCard';
import SummaryCard from './components/SummaryCard';
import './languages/i18n';
import LakeBackground from './asset/lake-background.jpg';
import Astronaut from './asset/not-found.svg';
import SearchPlace from './asset/search.svg';
import BackgroundColor from './components/BackgroundColor';
import BackgroundImage from './components/BackgroundImage';
import Animation from './components/Animation';
import axios from 'axios';
import { Card } from 'antd';
import toast from 'react-hot-toast';

function App() {
  // ✅ Fetch API key from .env file
  const API_KEY = process.env.REACT_APP_API_KEY;

  const { t, i18n } = useTranslation();
  const [noData, setNoData] = useState();
  const [searchTerm, setSearchTerm] = useState('');
  const [weatherData, setWeatherData] = useState([]);
  const [forecastList, setForecastList] = useState([]);
  const [city, setCity] = useState();
  const [weatherIcon, setWeatherIcon] = useState(
    `https://openweathermap.org/img/wn/10n@2x.png`
  );
  const [currentLanguage, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });
  const [loading, setLoading] = useState(false);
  const [backgroundSoundEnabled, setBackgroundSoundEnabled] = useState(true);
  const [isFahrenheitMode, setIsFahrenheitMode] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const degreeSymbol = useMemo(
    () => (isFahrenheitMode ? '\u00b0F' : '\u00b0C'),
    [isFahrenheitMode]
  );

  // 🌙 Theme handling
  useEffect(() => {
    if (isDark) document.body.classList.add('dark');
    else document.body.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) setIsDark(true);
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', (event) => setIsDark(event.matches));
  }, []);

  const toggleDark = () => setIsDark((prev) => !prev);
  const toggleFahrenheit = () => setIsFahrenheitMode(!isFahrenheitMode);

  // 🌤️ Fetch weather data (forecast version)
  const getWeather = async (location) => {
    setLoading(true);
    setWeatherData([]);

    try {
      const api_key = API_KEY;
      const url = `https://api.openweathermap.org/data/2.5/forecast?q=${location}&appid=${api_key}&units=metric`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.cod !== '200') {
        setNoData('Location Not Found');
        setCity('Unknown Location');
        setLoading(false);
        return;
      }

      setWeatherData(data);
      setCity(`${data.city.name}, ${data.city.country}`);
      setWeatherIcon(
        `https://openweathermap.org/img/wn/${data.list[0].weather[0].icon}@2x.png`
      );

      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch weather data');
      console.error(error);
      setLoading(false);
    }
  };

  // 📍 Get weather by coordinates
  const myIP = (location) => {
    const { latitude, longitude } = location.coords;
    getWeatherByCoords(latitude, longitude);
  };

  const getWeatherByCoords = async (lat, lon) => {
    setLoading(true);
    const api_key = API_KEY;
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.cod !== '200') {
        setNoData('Location Not Found');
        setCity('Unknown Location');
        setLoading(false);
        return;
      }

      setWeatherData(data);
      setCity(`${data.city.name}, ${data.city.country}`);
      setWeatherIcon(
        `https://openweathermap.org/img/wn/${data.list[0].weather[0].icon}@2x.png`
      );
      setLoading(false);
    } catch (error) {
      toast.error('Error fetching current location weather');
      console.error(error);
      setLoading(false);
    }
  };

  // 🧭 Load current location on page load
  useEffect(() => {
    window.addEventListener('load', function () {
      navigator.geolocation.getCurrentPosition(myIP);
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return toast.error('Please enter a location');
    getWeather(searchTerm);
  };

  return (
    <div className='container'>
      <div className='content'>
        <div className='form-container' style={{ backgroundImage: `url(${LakeBackground})` }}>
          <div className='name'>
            <Animation />
            <div className='toggle-container'>
              <input
                type='checkbox'
                className='checkbox'
                id='checkbox'
                checked={isDark}
                onChange={toggleDark}
              />
              <label htmlFor='checkbox' className='label'>
                <TbMoon style={{ color: '#a6ddf0' }} />
                <TbSun style={{ color: '#f5c32c' }} />
                <div className='ball' />
              </label>
            </div>
            <div className='city'>
              <TbMapSearch />
              <p>{city ?? 'Unknown Location'}</p>
            </div>
          </div>

          <form noValidate onSubmit={handleSubmit}>
            <div className='search-bar'>
              <input
                placeholder='Enter city name...'
                onChange={(e) => setSearchTerm(e.target.value)}
                value={searchTerm}
                required
              />
              <button className='s-icon' type='submit'>
                <TbSearch />
              </button>
            </div>
          </form>

          <button
            className='s-icon sound-toggler'
            onClick={() => setBackgroundSoundEnabled((prev) => !prev)}
          >
            {backgroundSoundEnabled ? <TbVolume /> : <TbVolumeOff />}
          </button>
        </div>

        <div className='info-container'>
          {loading ? (
            <div className='loader'></div>
          ) : (
            <>
              {!weatherData.list ? (
                <div className='nodata'>
                  <h1>{noData ?? 'No Data'}</h1>
                  <img src={SearchPlace} alt='search icon' />
                  <p>Try searching for a city like London or Tokyo.</p>
                </div>
              ) : (
                <DetailsCard
                  weather_icon={weatherIcon}
                  data={weatherData}
                  soundEnabled={backgroundSoundEnabled}
                  isFahrenheitMode={isFahrenheitMode}
                  degreeSymbol={degreeSymbol}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
