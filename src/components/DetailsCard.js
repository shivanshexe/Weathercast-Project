import React, { useMemo } from 'react';
import '../css/DetailsCard.css';
import BackgroundSound from './BackgroundSound';
import { useTranslation } from 'react-i18next';
import convertToFahrenheit from '../helpers/convertToFahrenheit';
import CloudsCard from './CloudsCard';
import MoreInfoCard from './MoreInfoCard';

function DetailsCard({
  weather_icon,
  data,
  soundEnabled,
  isFahrenheitMode,
  degreeSymbol,
}) {
  const { t } = useTranslation();

  // ✅ Always define these safely first (to avoid undefined errors)
  const listItem = data?.list?.[0];
  const clouds = listItem?.clouds || {};
  const main = listItem?.main || {};
  const weather = listItem?.weather || [];

  // ✅ Always call hooks (like useMemo) unconditionally
  const formattedData = useMemo(() => {
    if (!main || !main.temp) return {};
    return {
      temp: Math.round(
        isFahrenheitMode ? convertToFahrenheit(main.temp) : main.temp
      ),
      feels_like: Math.round(
        isFahrenheitMode
          ? convertToFahrenheit(main.feels_like)
          : main.feels_like
      ),
      temp_min: Math.round(
        isFahrenheitMode ? convertToFahrenheit(main.temp_min) : main.temp_min
      ),
      temp_max: Math.round(
        isFahrenheitMode ? convertToFahrenheit(main.temp_max) : main.temp_max
      ),
    };
  }, [
    isFahrenheitMode,
    main.feels_like,
    main.temp,
    main.temp_max,
    main.temp_min,
  ]);

  // ✅ Early return AFTER hooks (so ESLint stays happy)
  if (!listItem) {
    return (
      <div className="details">
        <p style={{ textAlign: 'center', color: '#888' }}>
          Loading weather data...
        </p>
      </div>
    );
  }

  return (
    <div className="details">
      <CloudsCard data={{ formattedData, degreeSymbol, weather, weather_icon }} />
      <MoreInfoCard data={{ formattedData, degreeSymbol, main, clouds, t }} />
      <BackgroundSound weather={weather?.[0]} soundEnabled={soundEnabled} />
    </div>
  );
}

export default DetailsCard;
