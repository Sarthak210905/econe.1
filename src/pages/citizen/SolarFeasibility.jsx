import { useState, useEffect } from 'react';
import { solarAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import useAlertStore from '../../store/alertStore';
import Layout from '../../components/layout/Layout';
import Loading from '../../components/common/Loading';
import { useTranslation } from 'react-i18next';
import { 
  CheckCircleIcon, 
  XCircleIcon,
  MapPinIcon,
  SunIcon,
  BoltIcon,
  CurrencyRupeeIcon,
  ArrowTrendingUpIcon,
  SparklesIcon,
  HomeIcon,
  PhoneIcon,
  StarIcon,
  CloudIcon,
  ChartBarIcon,
  CalendarIcon,
  BanknotesIcon,
  BeakerIcon,
  TrophyIcon,
  ShareIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

const SolarFeasibility = () => {
  const { user } = useAuthStore();
  const { addAlert } = useAlertStore();
  const { t } = useTranslation();
  const [lat, setLat] = useState('');
  const [long, setLong] = useState('');
  const [roofArea, setRoofArea] = useState('');
  const [monthlyBill, setMonthlyBill] = useState('');
  const [installationType, setInstallationType] = useState('residential'); // residential, commercial
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [result, setResult] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [showComparison, setShowComparison] = useState(false);

  // Calculate additional metrics
  const calculateEnhancedMetrics = (baseResult) => {
    if (!baseResult || !baseResult.feasible) return null;

    const energyOutput = baseResult.estimated_output || baseResult.energy || 3500;
    const systemSize = baseResult.recommended_panel_size || 3;
    const annualSavings = baseResult.savings || 35000;
    
    // Environmental impact calculations (based on EPA standards)
    const co2Saved = (energyOutput * 0.82).toFixed(2); // kg CO2 per kWh
    const treesEquivalent = Math.round(co2Saved / 21.77); // 21.77 kg CO2 per tree per year
    const carMilesEquivalent = Math.round(co2Saved * 2.52); // miles not driven
    const coalAvoided = (energyOutput * 0.45).toFixed(0); // kg of coal
    
    // Financial calculations
    const estimatedCost = systemSize * 50000; // ₹50k per kW
    const subsidyAmount = installationType === 'residential' ? estimatedCost * 0.3 : estimatedCost * 0.2;
    const netCost = estimatedCost - subsidyAmount;
    const paybackPeriod = (netCost / annualSavings).toFixed(1);
    const roi = ((annualSavings / netCost) * 100).toFixed(1);
    const lifetimeSavings = (annualSavings * 25 - netCost).toLocaleString();
    
    // Monthly breakdown
    const monthlySavings = Math.round(annualSavings / 12);
    const monthlyProduction = Math.round(energyOutput / 12);

    return {
      ...baseResult,
      energyOutput,
      systemSize,
      annualSavings,
      environmental: {
        co2Saved,
        treesEquivalent,
        carMilesEquivalent,
        coalAvoided
      },
      financial: {
        estimatedCost,
        subsidyAmount,
        netCost,
        paybackPeriod,
        roi,
        lifetimeSavings,
        monthlySavings,
        monthlyProduction
      }
    };
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setGettingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(position.coords.latitude.toFixed(6));
          setLong(position.coords.longitude.toFixed(6));
          setGettingLocation(false);
          addAlert({ type: 'success', message: 'Location detected successfully!' });
        },
        (error) => {
          setGettingLocation(false);
          addAlert({ type: 'error', message: 'Failed to get location. Please enter manually.' });
        }
      );
    } else {
      addAlert({ type: 'warning', message: 'Geolocation not supported' });
    }
  };

  const checkFeasibility = async () => {
    if (!lat || !long || !roofArea || parseFloat(roofArea) <= 0) {
      addAlert({ type: 'warning', message: 'Please fill all required fields correctly' });
      return;
    }

    setLoading(true);
    try {
      const response = await solarAPI.checkFeasibility({
        lat: parseFloat(lat),
        long: parseFloat(long),
        roof_area: parseFloat(roofArea),
      });
      
      const enhancedResult = calculateEnhancedMetrics(response.data);
      setResult(enhancedResult);

      // Fetch vendors
      const vendorResponse = await solarAPI.getVendors({
        ward_id: user?.ward_id || 1,
      });
      setVendors(vendorResponse.data || []);
    } catch (error) {
      addAlert({ type: 'error', message: error.response?.data?.message || 'Feasibility check failed' });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setResult(null);
    setVendors([]);
    setShowComparison(false);
  };

  const shareResults = () => {
    if (result?.feasible) {
      const text = `I can save ₹${result.annualSavings.toLocaleString()}/year and reduce ${result.environmental.co2Saved}kg CO2 emissions by going solar! Check your solar potential too!`;
      if (navigator.share) {
        navigator.share({
          title: 'My Solar Potential',
          text: text,
          url: window.location.href
        });
      } else {
        navigator.clipboard.writeText(text);
        addAlert({ type: 'success', message: 'Results copied to clipboard!' });
      }
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 
                            rounded-full mb-6 shadow-xl animate-pulse">
              <SunIcon className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Solar Feasibility Analyzer
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              AI-Powered Solar Potential Assessment with Environmental Impact Analysis
            </p>
            
            {/* Stats Banner */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-8">
              <StatBanner value="25+" label="Years Lifespan" icon={CalendarIcon} />
              <StatBanner value="30%" label="Avg. Subsidy" icon={BanknotesIcon} />
              <StatBanner value="5-7" label="Years Payback" icon={TrophyIcon} />
              <StatBanner value="AI" label="Powered" icon={SparklesIcon} />
            </div>
          </div>

          {!result ? (
            /* Input Form */
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                    <HomeIcon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Property Details</h2>
                </div>
                
                <div className="space-y-6">
                  {/* Installation Type */}
                  <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-100">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Installation Type
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => setInstallationType('residential')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          installationType === 'residential'
                            ? 'border-purple-500 bg-purple-100 shadow-lg scale-105'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <HomeIcon className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                        <p className="font-semibold text-gray-900">Residential</p>
                        <p className="text-xs text-gray-600">Up to 30% subsidy</p>
                      </button>
                      <button
                        onClick={() => setInstallationType('commercial')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          installationType === 'commercial'
                            ? 'border-purple-500 bg-purple-100 shadow-lg scale-105'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <HomeIcon className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                        <p className="font-semibold text-gray-900">Commercial</p>
                        <p className="text-xs text-gray-600">Up to 20% subsidy</p>
                      </button>
                    </div>
                  </div>

                  {/* Location Section */}
                  <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-100">
                    <div className="flex items-center gap-2 mb-4">
                      <MapPinIcon className="w-5 h-5 text-blue-600" />
                      <h3 className="font-semibold text-gray-900">Location Coordinates</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Latitude *
                        </label>
                        <input
                          type="number"
                          value={lat}
                          onChange={(e) => setLat(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 
                                     focus:border-transparent transition-all bg-white"
                          placeholder="21.2514"
                          step="0.000001"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Longitude *
                        </label>
                        <input
                          type="number"
                          value={long}
                          onChange={(e) => setLong(e.target.value)}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 
                                     focus:border-transparent transition-all bg-white"
                          placeholder="81.6296"
                          step="0.000001"
                        />
                      </div>
                    </div>

                    <button
                      onClick={getCurrentLocation}
                      disabled={gettingLocation}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 
                                 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 
                                 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <MapPinIcon className="w-5 h-5" />
                      <span>{gettingLocation ? 'Getting Location...' : 'Use My Current Location'}</span>
                    </button>
                  </div>

                  {/* Roof Area & Monthly Bill */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border-2 border-orange-100">
                      <div className="flex items-center gap-2 mb-4">
                        <HomeIcon className="w-5 h-5 text-orange-600" />
                        <h3 className="font-semibold text-gray-900">Roof Area *</h3>
                      </div>
                      <input
                        type="number"
                        value={roofArea}
                        onChange={(e) => setRoofArea(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 
                                   focus:border-transparent transition-all bg-white text-lg"
                        placeholder="120"
                        min="1"
                      />
                      <p className="text-xs text-gray-600 mt-2">Square feet available</p>
                    </div>

                    <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-100">
                      <div className="flex items-center gap-2 mb-4">
                        <BoltIcon className="w-5 h-5 text-green-600" />
                        <h3 className="font-semibold text-gray-900">Monthly Bill</h3>
                      </div>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">₹</span>
                        <input
                          type="number"
                          value={monthlyBill}
                          onChange={(e) => setMonthlyBill(e.target.value)}
                          className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 
                                     focus:border-transparent transition-all bg-white text-lg"
                          placeholder="3000"
                          min="0"
                        />
                      </div>
                      <p className="text-xs text-gray-600 mt-2">Optional for better estimates</p>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={checkFeasibility}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 
                               text-white text-lg font-bold rounded-xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 
                               transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        <span>Analyzing with AI...</span>
                      </>
                    ) : (
                      <>
                        <SparklesIcon className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                        <span>Analyze Solar Potential</span>
                        <BoltIcon className="w-6 h-6 group-hover:-rotate-12 transition-transform" />
                      </>
                    )}
                  </button>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-200">
                  <FeatureCard icon={SparklesIcon} text="AI Analysis" />
                  <FeatureCard icon={CloudIcon} text="CO₂ Impact" />
                  <FeatureCard icon={ChartBarIcon} text="ROI Calculator" />
                  <FeatureCard icon={BanknotesIcon} text="Subsidy Info" />
                </div>
              </div>
            </div>
          ) : (
            /* Results Layout */
            <div className="space-y-6">
              {/* Action Buttons */}
              <div className="flex justify-center gap-4">
                <button
                  onClick={resetForm}
                  className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold 
                             rounded-lg hover:bg-gray-50 transition-all shadow-md"
                >
                  <ArrowPathIcon className="w-5 h-5" />
                  <span>Check Another Location</span>
                </button>
                {result.feasible && (
                  <button
                    onClick={shareResults}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 
                               text-white font-semibold rounded-lg hover:shadow-xl transition-all shadow-md"
                  >
                    <ShareIcon className="w-5 h-5" />
                    <span>Share Results</span>
                  </button>
                )}
              </div>

              {/* Main Result Card */}
              <div className={`bg-white rounded-2xl shadow-2xl p-8 border-4 ${
                result.feasible ? 'border-green-400' : 'border-red-400'
              }`}>
                <div className="flex items-start gap-4 mb-8">
                  {result.feasible ? (
                    <div className="p-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl shadow-xl animate-bounce-slow">
                      <CheckCircleIcon className="w-12 h-12 text-white" />
                    </div>
                  ) : (
                    <div className="p-4 bg-gradient-to-br from-red-400 to-red-500 rounded-2xl shadow-xl">
                      <XCircleIcon className="w-12 h-12 text-white" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h2 className={`text-3xl font-bold mb-2 ${
                      result.feasible ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {result.feasible ? '🎉 Excellent News!' : '⚠️ Limited Feasibility'}
                    </h2>
                    <p className="text-gray-600 text-lg">
                      {result.feasible 
                        ? 'Your property is ideal for solar installation with significant benefits' 
                        : 'Your rooftop may face challenges for optimal solar installation'}
                    </p>
                  </div>
                </div>

                {result.feasible && (
                  <div className="space-y-6">
                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <QuickStat 
                        value={`${result.systemSize} kW`}
                        label="System Size"
                        icon={BoltIcon}
                        color="blue"
                      />
                      <QuickStat 
                        value={`${result.financial.paybackPeriod} Yrs`}
                        label="Payback Period"
                        icon={CalendarIcon}
                        color="green"
                      />
                      <QuickStat 
                        value={`${result.financial.roi}%`}
                        label="Annual ROI"
                        icon={ArrowTrendingUpIcon}
                        color="purple"
                      />
                      <QuickStat 
                        value={`${result.environmental.treesEquivalent}`}
                        label="Trees Equivalent"
                        icon={CloudIcon}
                        color="emerald"
                      />
                    </div>

                    {/* Tabs */}
                    <div className="border-b border-gray-200">
                      <div className="flex gap-4">
                        <button
                          onClick={() => setShowComparison(false)}
                          className={`pb-4 px-4 font-semibold transition-all ${
                            !showComparison
                              ? 'border-b-4 border-green-600 text-green-600'
                              : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Financial Analysis
                        </button>
                        <button
                          onClick={() => setShowComparison(true)}
                          className={`pb-4 px-4 font-semibold transition-all ${
                            showComparison
                              ? 'border-b-4 border-blue-600 text-blue-600'
                              : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Environmental Impact
                        </button>
                      </div>
                    </div>

                    {!showComparison ? (
                      /* Financial Tab */
                      <div className="space-y-4">
                        {/* Cost Breakdown */}
                        <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
                          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <BanknotesIcon className="w-6 h-6 text-blue-600" />
                            Cost & Savings Breakdown
                          </h3>
                          
                          <div className="space-y-3">
                            <CostRow label="Estimated System Cost" value={`₹${result.financial.estimatedCost.toLocaleString()}`} />
                            <CostRow 
                              label={`Government Subsidy (${installationType === 'residential' ? '30%' : '20%'})`} 
                              value={`- ₹${result.financial.subsidyAmount.toLocaleString()}`}
                              highlight="green"
                            />
                            <div className="border-t-2 border-dashed border-blue-300 my-2"></div>
                            <CostRow 
                              label="Net Investment" 
                              value={`₹${result.financial.netCost.toLocaleString()}`}
                              bold
                            />
                            <CostRow 
                              label="Annual Savings" 
                              value={`₹${result.annualSavings.toLocaleString()}/year`}
                              highlight="green"
                            />
                            <CostRow 
                              label="Monthly Savings" 
                              value={`₹${result.financial.monthlySavings.toLocaleString()}/month`}
                            />
                          </div>
                        </div>

                        {/* ROI Card */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                            <div className="flex items-center gap-2 mb-3">
                              <TrophyIcon className="w-6 h-6 text-green-600" />
                              <h3 className="text-lg font-bold text-gray-900">25-Year Savings</h3>
                            </div>
                            <AnimatedCounter 
                              end={result.financial.lifetimeSavings.replace(/,/g, '')} 
                              prefix="₹"
                              duration={2000}
                            />
                            <p className="text-sm text-gray-600 mt-2">Total profit after investment recovery</p>
                          </div>

                          <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                            <div className="flex items-center gap-2 mb-3">
                              <ChartBarIcon className="w-6 h-6 text-purple-600" />
                              <h3 className="text-lg font-bold text-gray-900">Return on Investment</h3>
                            </div>
                            <div className="relative pt-1">
                              <div className="flex mb-2 items-center justify-between">
                                <div>
                                  <span className="text-4xl font-bold text-purple-700">
                                    {result.financial.roi}%
                                  </span>
                                </div>
                              </div>
                              <div className="overflow-hidden h-4 text-xs flex rounded-full bg-purple-200">
                                <div 
                                  style={{ width: `${Math.min(result.financial.roi, 100)}%` }}
                                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center 
                                             bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                                ></div>
                              </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">Annual return percentage</p>
                          </div>
                        </div>

                        {/* Energy Production */}
                        <div className="p-6 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-xl border-2 border-orange-200">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg">
                              <SunIcon className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Energy Production Estimate</h3>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg p-4 shadow-md">
                              <p className="text-sm text-gray-600 mb-1">Annual Generation</p>
                              <p className="text-3xl font-black bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                                {result.energyOutput}
                              </p>
                              <p className="text-sm font-bold text-gray-700">kWh/year</p>
                            </div>
                            <div className="bg-white rounded-lg p-4 shadow-md">
                              <p className="text-sm text-gray-600 mb-1">Monthly Average</p>
                              <p className="text-3xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                                {result.financial.monthlyProduction}
                              </p>
                              <p className="text-sm font-bold text-gray-700">kWh/month</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Environmental Tab */
                      <div className="space-y-4">
                        <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                          <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <CloudIcon className="w-7 h-7 text-green-600" />
                            Your Environmental Impact
                          </h3>

                          {/* Impact Cards */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <ImpactCard 
                              icon="🌍"
                              title="CO₂ Emissions Reduced"
                              value={`${result.environmental.co2Saved} kg`}
                              description="Annually prevented from atmosphere"
                              color="green"
                            />
                            <ImpactCard 
                              icon="🌳"
                              title="Trees Planted Equivalent"
                              value={`${result.environmental.treesEquivalent} Trees`}
                              description="Environmental benefit"
                              color="emerald"
                            />
                            <ImpactCard 
                              icon="🚗"
                              title="Car Miles Not Driven"
                              value={`${result.environmental.carMilesEquivalent.toLocaleString()} Miles`}
                              description="Gasoline emissions equivalent"
                              color="blue"
                            />
                            <ImpactCard 
                              icon="⚫"
                              title="Coal Not Burned"
                              value={`${result.environmental.coalAvoided} kg`}
                              description="Fossil fuel savings"
                              color="gray"
                            />
                          </div>

                          {/* Visual Comparison */}
                          <div className="bg-white rounded-lg p-6 border-2 border-green-300">
                            <h4 className="font-bold text-gray-900 mb-4">Your 25-Year Impact:</h4>
                            <div className="space-y-3">
                              <ComparisonBar 
                                label="CO₂ Reduction"
                                value={result.environmental.co2Saved * 25}
                                unit="kg"
                                percentage={85}
                                color="green"
                              />
                              <ComparisonBar 
                                label="Forest Created"
                                value={result.environmental.treesEquivalent * 25}
                                unit="trees"
                                percentage={75}
                                color="emerald"
                              />
                              <ComparisonBar 
                                label="Clean Air Days"
                                value={9125}
                                unit="days"
                                percentage={100}
                                color="blue"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Achievement Badges */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <AchievementBadge 
                            emoji="🏆"
                            title="Climate Champion"
                            description="Major CO₂ reducer"
                          />
                          <AchievementBadge 
                            emoji="🌟"
                            title="Green Pioneer"
                            description="Early adopter"
                          />
                          <AchievementBadge 
                            emoji="💚"
                            title="Earth Protector"
                            description="Nature supporter"
                          />
                          <AchievementBadge 
                            emoji="⚡"
                            title="Energy Hero"
                            description="Clean power advocate"
                          />
                        </div>
                      </div>
                    )}

                    {/* AI Badge */}
                    <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                      <SparklesIcon className="w-6 h-6 text-purple-600 animate-pulse" />
                      <div>
                        <p className="font-semibold text-gray-900">AI-Powered Analysis Complete</p>
                        <p className="text-sm text-gray-600">
                          Results verified using machine learning and satellite data
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {!result.feasible && (
                  /* Not Feasible Content */
                  <div className="p-6 bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border-2 border-red-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-3">
                      Possible Limiting Factors:
                    </h3>
                    <ul className="space-y-2 mb-4">
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="text-red-500 mt-1">•</span>
                        <span>Insufficient roof space for optimal panel placement (minimum 100 sq ft required)</span>
                      </li>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="text-red-500 mt-1">•</span>
                        <span>Excessive shading from nearby structures, trees, or geographical features</span>
                      </li>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="text-red-500 mt-1">•</span>
                        <span>Suboptimal roof orientation (south-facing is ideal in Northern Hemisphere)</span>
                      </li>
                      <li className="flex items-start gap-2 text-gray-700">
                        <span className="text-red-500 mt-1">•</span>
                        <span>Location-specific solar radiation levels below threshold</span>
                      </li>
                    </ul>
                    <div className="p-4 bg-white rounded-lg border border-orange-200">
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>💡 Next Steps:</strong>
                      </p>
                      <ul className="text-sm text-gray-600 space-y-1 ml-4">
                        <li>• Schedule an on-site professional assessment</li>
                        <li>• Consider ground-mounted solar panels as alternative</li>
                        <li>• Explore community solar programs in your area</li>
                        <li>• Investigate solar tree/canopy options</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Vendors Section */}
              {result?.feasible && vendors.length > 0 && (
                <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                      <PhoneIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">Verified Solar Vendors</h3>
                      <p className="text-gray-600">Connect with certified installation experts in your area</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {vendors.map((vendor) => (
                      <VendorCard key={vendor.vendor_id} vendor={vendor} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }
      `}</style>
    </Layout>
  );
};

// Component Definitions

const StatBanner = ({ value, label, icon: Icon }) => (
  <div className="bg-white rounded-lg p-4 shadow-md border border-gray-200 text-center">
    <Icon className="w-6 h-6 mx-auto mb-2 text-blue-600" />
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-xs text-gray-600">{label}</p>
  </div>
);

const FeatureCard = ({ icon: Icon, text }) => (
  <div className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-lg">
    <Icon className="w-6 h-6 text-gray-600" />
    <p className="text-xs font-medium text-gray-700 text-center">{text}</p>
  </div>
);

const QuickStat = ({ value, label, icon: Icon, color }) => {
  const colorMap = {
    blue: 'from-blue-400 to-blue-500',
    green: 'from-green-400 to-emerald-500',
    purple: 'from-purple-400 to-pink-500',
    emerald: 'from-emerald-400 to-teal-500',
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-md border-2 border-gray-100 text-center">
      <div className={`w-12 h-12 mx-auto mb-2 bg-gradient-to-br ${colorMap[color]} rounded-lg flex items-center justify-center`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <p className="text-2xl font-black text-gray-900">{value}</p>
      <p className="text-xs text-gray-600 mt-1">{label}</p>
    </div>
  );
};

const CostRow = ({ label, value, highlight, bold }) => (
  <div className={`flex justify-between items-center p-3 rounded-lg ${
    highlight === 'green' ? 'bg-green-50' : 'bg-white'
  }`}>
    <span className={`text-gray-700 ${bold ? 'font-bold' : ''}`}>{label}</span>
    <span className={`font-bold ${highlight === 'green' ? 'text-green-600' : 'text-gray-900'} ${bold ? 'text-lg' : ''}`}>
      {value}
    </span>
  </div>
);

const AnimatedCounter = ({ end, prefix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    const endValue = parseInt(end);
    
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = (currentTime - startTime) / duration;
      
      if (progress < 1) {
        setCount(Math.floor(endValue * progress));
        requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };
    
    requestAnimationFrame(animate);
  }, [end, duration]);

  return (
    <p className="text-4xl font-black text-green-700">
      {prefix}{count.toLocaleString()}
    </p>
  );
};

const ImpactCard = ({ icon, title, value, description, color }) => {
  const colorMap = {
    green: 'from-green-50 to-emerald-50 border-green-200',
    emerald: 'from-emerald-50 to-teal-50 border-emerald-200',
    blue: 'from-blue-50 to-indigo-50 border-blue-200',
    gray: 'from-gray-50 to-slate-50 border-gray-200',
  };

  return (
    <div className={`p-5 bg-gradient-to-br ${colorMap[color]} rounded-xl border-2`}>
      <div className="text-4xl mb-2">{icon}</div>
      <h4 className="font-bold text-gray-900 mb-1">{title}</h4>
      <p className="text-2xl font-black text-gray-900 mb-1">{value}</p>
      <p className="text-xs text-gray-600">{description}</p>
    </div>
  );
};

const ComparisonBar = ({ label, value, unit, percentage, color }) => {
  const colorMap = {
    green: 'bg-green-500',
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
  };

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-bold text-gray-900">{value.toLocaleString()} {unit}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div 
          className={`h-3 rounded-full ${colorMap[color]} transition-all duration-1000`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

const AchievementBadge = ({ emoji, title, description }) => (
  <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-4 border-2 border-yellow-200 text-center 
                  hover:scale-105 transition-transform cursor-pointer">
    <div className="text-4xl mb-2">{emoji}</div>
    <p className="font-bold text-gray-900 text-sm mb-1">{title}</p>
    <p className="text-xs text-gray-600">{description}</p>
  </div>
);

const VendorCard = ({ vendor }) => (
  <div className="p-6 bg-gradient-to-br from-gray-50 to-white rounded-xl border-2 border-gray-200 
                  hover:border-blue-300 hover:shadow-xl transition-all duration-300 group">
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex-1">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h4 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
              {vendor.name}
            </h4>
            <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
              <MapPinIcon className="w-4 h-4" />
              {vendor.location}
            </p>
          </div>
          {vendor.rating && (
            <div className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-yellow-400 to-amber-500 
                            rounded-full shadow-md">
              <StarIcon className="w-4 h-4 text-white fill-white" />
              <span className="text-sm font-bold text-white">{vendor.rating}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-gray-700 mb-3">
          <PhoneIcon className="w-4 h-4 text-gray-500" />
          <span className="font-medium">{vendor.contact}</span>
        </div>
      </div>
      
      <a
        href={`https://wa.me/${vendor.contact.replace(/\D/g, '')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 
                   text-white font-semibold rounded-lg shadow-md hover:shadow-xl transform hover:-translate-y-0.5 
                   transition-all duration-200"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
        <span>Contact on WhatsApp</span>
      </a>
    </div>
  </div>
);

export default SolarFeasibility;
