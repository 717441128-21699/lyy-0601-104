import {
  WeatherState,
  WeatherType,
  TimeOfDay,
  Season,
  DisplayMessage,
  SurvivalSDKConfig,
} from './types';
import { TextProvider } from './texts';

const TIME_OF_DAY_ORDER: TimeOfDay[] = [
  'dawn',
  'morning',
  'noon',
  'afternoon',
  'dusk',
  'night',
  'midnight',
];

const SEASON_ORDER: Season[] = ['spring', 'summer', 'autumn', 'winter'];

const SEASON_BASE_TEMP: Record<Season, { min: number; max: number }> = {
  spring: { min: 10, max: 25 },
  summer: { min: 22, max: 40 },
  autumn: { min: 5, max: 22 },
  winter: { min: -15, max: 5 },
};

const TIME_OF_DAY_TEMP_MOD: Record<TimeOfDay, number> = {
  dawn: -3,
  morning: 0,
  noon: 5,
  afternoon: 3,
  dusk: -2,
  night: -6,
  midnight: -8,
};

const WEATHER_TEMP_MOD: Record<WeatherType, number> = {
  clear: 2,
  cloudy: 0,
  rain: -3,
  storm: -5,
  snow: -8,
  heatwave: 8,
  coldwave: -12,
  fog: -1,
};

const SEASON_WEATHER_WEIGHTS: Record<Season, Record<WeatherType, number>> = {
  spring: {
    clear: 30,
    cloudy: 25,
    rain: 30,
    storm: 5,
    snow: 2,
    heatwave: 0,
    coldwave: 3,
    fog: 5,
  },
  summer: {
    clear: 35,
    cloudy: 15,
    rain: 20,
    storm: 10,
    snow: 0,
    heatwave: 10,
    coldwave: 0,
    fog: 10,
  },
  autumn: {
    clear: 25,
    cloudy: 30,
    rain: 25,
    storm: 5,
    snow: 5,
    heatwave: 0,
    coldwave: 5,
    fog: 5,
  },
  winter: {
    clear: 20,
    cloudy: 25,
    rain: 10,
    storm: 5,
    snow: 25,
    heatwave: 0,
    coldwave: 10,
    fog: 5,
  },
};

export class WeatherSystem {
  private state: WeatherState;
  private textProvider: TextProvider;
  private ticksPerDay: number;
  private ticksPerSeason: number;
  private currentTick: number = 0;
  private weatherChangeCounter: number = 0;
  private nextWeatherChange: number;

  constructor(textProvider: TextProvider, config: SurvivalSDKConfig = {}) {
    this.textProvider = textProvider;
    const ticksPerHour = 60 / (config.tickIntervalSeconds || 60);
    this.ticksPerDay = Math.floor(ticksPerHour * 24);
    this.ticksPerSeason = this.ticksPerDay * 30;

    const season = config.startSeason || 'spring';
    const timeOfDay = 'morning';
    const baseTemp = this.calculateBaseTemperature(season, timeOfDay);

    this.state = {
      type: 'clear',
      temperature: baseTemp,
      humidity: 50,
      windSpeed: 5,
      season,
      timeOfDay,
      dayNumber: 1,
      durationTicks: 0,
    };

    this.nextWeatherChange = this.rollNextWeatherChange();
  }

  getState(): Readonly<WeatherState> {
    return { ...this.state };
  }

  getTicksPerDay(): number {
    return this.ticksPerDay;
  }

  getCurrentTick(): number {
    return this.currentTick;
  }

  setWeather(type: WeatherType, durationTicks?: number): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    if (this.state.type !== type) {
      const oldType = this.state.type;
      this.state.type = type;
      this.state.durationTicks = durationTicks || this.rollWeatherDuration(type);

      messages.push({
        id: `weather-change-${this.currentTick}`,
        text: this.textProvider.get(`weather.change.${type}`),
        type: this.getWeatherMessageType(type),
        timestamp: Date.now(),
        category: 'weather',
      });

      this.updateTemperatureHumidityWind();
    }
    return messages;
  }

  forceSeason(season: Season): DisplayMessage[] {
    const messages: DisplayMessage[] = [];
    if (this.state.season !== season) {
      this.state.season = season;
      messages.push({
        id: `season-change-${this.currentTick}`,
        text: this.textProvider.get(`weather.season.${season}`),
        type: 'info',
        timestamp: Date.now(),
        category: 'weather',
      });
      this.updateTemperatureHumidityWind();
    }
    return messages;
  }

  private rollNextWeatherChange(): number {
    return Math.floor(Math.random() * 60) + 20;
  }

  private rollWeatherDuration(type: WeatherType): number {
    switch (type) {
      case 'storm':
        return 10 + Math.floor(Math.random() * 15);
      case 'heatwave':
      case 'coldwave':
        return 40 + Math.floor(Math.random() * 60);
      case 'snow':
      case 'rain':
        return 20 + Math.floor(Math.random() * 30);
      case 'fog':
        return 8 + Math.floor(Math.random() * 12);
      default:
        return 30 + Math.floor(Math.random() * 50);
    }
  }

  private calculateBaseTemperature(season: Season, timeOfDay: TimeOfDay): number {
    const temps = SEASON_BASE_TEMP[season];
    const mid = (temps.min + temps.max) / 2;
    const range = (temps.max - temps.min) / 2;
    const seasonal = mid + Math.sin(Math.random() * Math.PI * 2) * range * 0.5;
    return seasonal + TIME_OF_DAY_TEMP_MOD[timeOfDay];
  }

  private updateTemperatureHumidityWind(): void {
    const base = this.calculateBaseTemperature(this.state.season, this.state.timeOfDay);
    const weatherMod = WEATHER_TEMP_MOD[this.state.type];
    const target = base + weatherMod;
    const diff = target - this.state.temperature;
    this.state.temperature += Math.sign(diff) * Math.min(Math.abs(diff), 3);
    this.state.temperature = Math.round(this.state.temperature * 10) / 10;

    switch (this.state.type) {
      case 'clear':
        this.state.humidity = 30 + Math.random() * 20;
        this.state.windSpeed = 2 + Math.random() * 5;
        break;
      case 'cloudy':
        this.state.humidity = 50 + Math.random() * 20;
        this.state.windSpeed = 5 + Math.random() * 8;
        break;
      case 'rain':
        this.state.humidity = 75 + Math.random() * 20;
        this.state.windSpeed = 8 + Math.random() * 10;
        break;
      case 'storm':
        this.state.humidity = 90 + Math.random() * 10;
        this.state.windSpeed = 25 + Math.random() * 20;
        break;
      case 'snow':
        this.state.humidity = 60 + Math.random() * 25;
        this.state.windSpeed = 10 + Math.random() * 15;
        break;
      case 'heatwave':
        this.state.humidity = 15 + Math.random() * 15;
        this.state.windSpeed = 1 + Math.random() * 3;
        break;
      case 'coldwave':
        this.state.humidity = 40 + Math.random() * 20;
        this.state.windSpeed = 15 + Math.random() * 20;
        break;
      case 'fog':
        this.state.humidity = 85 + Math.random() * 15;
        this.state.windSpeed = 0.5 + Math.random() * 2;
        break;
    }

    this.state.humidity = Math.round(this.state.humidity);
    this.state.windSpeed = Math.round(this.state.windSpeed * 10) / 10;
  }

  private getWeatherMessageType(type: WeatherType): DisplayMessage['type'] {
    switch (type) {
      case 'storm':
      case 'heatwave':
      case 'coldwave':
        return 'danger';
      case 'rain':
      case 'snow':
      case 'fog':
        return 'warning';
      default:
        return 'info';
    }
  }

  private getCurrentTimeOfDay(): TimeOfDay {
    const tickInDay = this.currentTick % this.ticksPerDay;
    const ratio = tickInDay / this.ticksPerDay;
    const index = Math.min(
      TIME_OF_DAY_ORDER.length - 1,
      Math.floor(ratio * TIME_OF_DAY_ORDER.length)
    );
    return TIME_OF_DAY_ORDER[index];
  }

  private getCurrentSeason(): Season {
    const tickInYear = this.currentTick % (this.ticksPerSeason * 4);
    const seasonIndex = Math.floor(tickInYear / this.ticksPerSeason);
    return SEASON_ORDER[seasonIndex];
  }

  private rollNewWeather(): WeatherType {
    const weights = SEASON_WEATHER_WEIGHTS[this.state.season];
    const entries = Object.entries(weights) as [WeatherType, number][];
    const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
    let random = Math.random() * totalWeight;

    for (const [type, weight] of entries) {
      random -= weight;
      if (random <= 0) {
        return type;
      }
    }

    return 'clear';
  }

  tick(): {
    weatherChanged: boolean;
    timeAdvanced: boolean;
    dayPassed: boolean;
    newDayNumber?: number;
    messages: DisplayMessage[];
    newWeather?: WeatherState;
  } {
    this.currentTick++;
    const messages: DisplayMessage[] = [];
    let weatherChanged = false;
    let timeAdvanced = false;
    let dayPassed = false;
    let newDayNumber: number | undefined;

    const oldDayNumber = this.state.dayNumber;
    const oldTimeOfDay = this.state.timeOfDay;

    this.state.dayNumber = Math.floor(this.currentTick / this.ticksPerDay) + 1;

    if (this.state.dayNumber !== oldDayNumber) {
      dayPassed = true;
      newDayNumber = this.state.dayNumber;
      messages.push({
        id: `new-day-${this.currentTick}`,
        text: this.textProvider.get('general.newDay', { dayNumber: this.state.dayNumber }),
        type: 'info',
        timestamp: Date.now(),
        category: 'weather',
      });
    }

    const newTimeOfDay = this.getCurrentTimeOfDay();
    if (newTimeOfDay !== oldTimeOfDay) {
      timeAdvanced = true;
      this.state.timeOfDay = newTimeOfDay;
      messages.push({
        id: `time-change-${this.currentTick}`,
        text: this.textProvider.get(`weather.time.${newTimeOfDay}`),
        type: 'info',
        timestamp: Date.now(),
        category: 'weather',
      });
      this.updateTemperatureHumidityWind();
    }

    const newSeason = this.getCurrentSeason();
    if (newSeason !== this.state.season) {
      this.state.season = newSeason;
      messages.push({
        id: `season-change-${this.currentTick}`,
        text: this.textProvider.get(`weather.season.${newSeason}`),
        type: 'info',
        timestamp: Date.now(),
        category: 'weather',
      });
    }

    this.state.durationTicks++;
    this.weatherChangeCounter++;

    if (this.state.durationTicks >= this.rollWeatherDuration(this.state.type) ||
        this.weatherChangeCounter >= this.nextWeatherChange) {
      const newWeatherType = this.rollNewWeather();
      if (newWeatherType !== this.state.type) {
        this.state.type = newWeatherType;
        this.state.durationTicks = 0;
        weatherChanged = true;
        messages.push({
          id: `weather-change-${this.currentTick}`,
          text: this.textProvider.get(`weather.change.${newWeatherType}`),
          type: this.getWeatherMessageType(newWeatherType),
          timestamp: Date.now(),
          category: 'weather',
        });
      }
      this.weatherChangeCounter = 0;
      this.nextWeatherChange = this.rollNextWeatherChange();
      this.updateTemperatureHumidityWind();
    } else if (!timeAdvanced) {
      const base = this.calculateBaseTemperature(this.state.season, this.state.timeOfDay);
      const weatherMod = WEATHER_TEMP_MOD[this.state.type];
      const target = base + weatherMod + (Math.random() - 0.5) * 2;
      const diff = target - this.state.temperature;
      this.state.temperature += Math.sign(diff) * Math.min(Math.abs(diff), 0.5);
      this.state.temperature = Math.round(this.state.temperature * 10) / 10;
    }

    return {
      weatherChanged,
      timeAdvanced,
      dayPassed,
      newDayNumber,
      messages,
      newWeather: weatherChanged ? { ...this.state } : undefined,
    };
  }

  getTemperatureCategory(): 'freezing' | 'cold' | 'cool' | 'mild' | 'warm' | 'hot' | 'scorching' {
    const temp = this.state.temperature;
    if (temp < -10) return 'freezing';
    if (temp < 5) return 'cold';
    if (temp < 15) return 'cool';
    if (temp < 25) return 'mild';
    if (temp < 32) return 'warm';
    if (temp < 38) return 'hot';
    return 'scorching';
  }

  reset(): void {
    this.currentTick = 0;
    this.weatherChangeCounter = 0;
    this.nextWeatherChange = this.rollNextWeatherChange();
    this.state = {
      type: 'clear',
      temperature: this.calculateBaseTemperature('spring', 'morning'),
      humidity: 50,
      windSpeed: 5,
      season: 'spring',
      timeOfDay: 'morning',
      dayNumber: 1,
      durationTicks: 0,
    };
  }
}
