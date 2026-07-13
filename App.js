import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Animated,
  RefreshControl,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { downloadExcel } from './xlsxExport';

// Import Google Fonts
import {
  useFonts,
  Sora_500Medium,
  Sora_600SemiBold,
  Sora_700Bold,
  Sora_800ExtraBold
} from '@expo-google-fonts/sora';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold
} from '@expo-google-fonts/inter';
import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
  IBMPlexMono_600SemiBold
} from '@expo-google-fonts/ibm-plex-mono';

// Components & Views
import Header from './components/Header';
import TabBar from './components/TabBar';
import CustomAlert from './components/CustomAlert';
import ShimmerLoader from './components/ShimmerLoader';
import CatalogModal from './components/CatalogModal';
import SizeDropdownModal from './components/SizeDropdownModal';
import LogEntryView from './views/LogEntryView';
import DashboardView from './views/DashboardView';
import ReportsView from './views/ReportsView';
import PinScreen from './views/PinScreen';
import SettingsView from './views/SettingsView';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import AnimatedSplash from './components/AnimatedSplash';

// Production Vercel backend URL
const API_URL = 'https://desi-bar-ex-backend-axg5.vercel.app';

export default function App() {
  // Load fonts
  const [fontsLoaded] = useFonts({
    Sora_500Medium,
    Sora_600SemiBold,
    Sora_700Bold,
    Sora_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
    IBMPlexMono_600SemiBold
  });

  const [isVerified, setIsVerified] = useState(false);
  const [ownerPin, setOwnerPin] = useState('');
  const [activeTab, setActiveTab] = useState('entry'); // 'entry', 'dash', 'report'
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [entries, setEntries] = useState([]);
  const [catalog, setCatalog] = useState({ beer_sale: [], liquor_sale: [] });
  
  // Form State
  const [editingId, setEditingId] = useState(null);
  const [brand, setBrand] = useState('');
  const [size, setSize] = useState('180');
  const [customSize, setCustomSize] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [ob, setOb] = useState('0');
  const [recp, setRecp] = useState('0');
  const [sale, setSale] = useState('0');
  const [rate, setRate] = useState('0');
  const [showSizeDropdown, setShowSizeDropdown] = useState(false);

  // Dashboard State
  const [dashFilter, setDashFilter] = useState('all'); // 'all', 'today', '7d', '30d'
  const [expandedDates, setExpandedDates] = useState({});

  // Report State
  const [repFrom, setRepFrom] = useState(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
  const [repTo, setRepTo] = useState(new Date());
  const [showRepFromPicker, setShowRepFromPicker] = useState(false);
  const [showRepToPicker, setShowRepToPicker] = useState(false);
  const [reportPreset, setReportPreset] = useState('7');

  // Brand Catalog Modal
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Custom Animated Modal Alert Config
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: []
  });

  // Tab slider indicators
  const tabSlider = useRef(new Animated.Value(0)).current;
  const [tabContainerWidth, setTabContainerWidth] = useState(0);

  // Initial Load
  useEffect(() => {
    fetchCatalog();
    checkLaunchAuth();
  }, [fontsLoaded]);

  const checkLaunchAuth = async () => {
    if (!fontsLoaded) return;
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const isSupported = hasHardware && isEnrolled;
      setBiometricsAvailable(isSupported);

      const bioEnabled = await SecureStore.getItemAsync('biometrics_enabled');
      const isBioEnabled = bioEnabled === 'true';
      setBiometricsEnabled(isBioEnabled);

      const savedPin = await SecureStore.getItemAsync('owner_pin');
      if (savedPin) {
        if (isSupported && isBioEnabled) {
          await handleTriggerBiometrics();
        } else {
          setOwnerPin(savedPin);
          setIsVerified(true);
          fetchEntries(savedPin);
        }
      }
    } catch (err) {
      console.warn('Auth check error:', err);
    }
  };

  const handleTriggerBiometrics = async () => {
    try {
      // The stored owner PIN is the key biometric unlock uses.
      const savedPin = await SecureStore.getItemAsync('owner_pin');
      if (!savedPin) {
        triggerCustomAlert(
          'PIN Required',
          'Please log in once with your PIN to enable biometric unlock.'
        );
        return;
      }

      // Prompt the actual fingerprint / Face ID scan.
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock DesiBarEx',
        fallbackLabel: 'Use PIN',
        cancelLabel: 'Use PIN'
      });
      if (result.success) {
        setOwnerPin(savedPin);
        setIsVerified(true);
        fetchEntries(savedPin);
      }
      // If not successful (cancelled / not recognised) the PIN keypad stays available as fallback.
    } catch (err) {
      console.warn('Biometric authentication error:', err);
    }
  };

  // Autofill OB when Brand, Size, or Date changes
  useEffect(() => {
    autoFillOB();
  }, [brand, size, customSize, date]);

  // Fetch brand catalog from Backend API
  const fetchCatalog = async () => {
    try {
      const res = await fetch(`${API_URL}/api/catalog`);
      const data = await res.json();
      if (data && data.ledger) {
        const beerBrands = (data.ledger.beer_sale || []).map(x => typeof x === 'string' ? x : x.item);
        const liquorBrands = (data.ledger.liquor_sale || []).map(x => typeof x === 'string' ? x : x.item);
        setCatalog({
          beer_sale: beerBrands,
          liquor_sale: liquorBrands
        });
      }
    } catch (err) {
      console.warn('Failed to fetch catalog from backend. Using static fallback.', err);
      setCatalog({
        beer_sale: ["K.F. Can","K.F. Strong","Knock Out","Budwiser L Can","Tuborg","Old Monk","Power Cool","Carlsburg","Bacardi Orange","Breezer Orange","Cola","Soda","Red Bull","Water","Green Monk"],
        liquor_sale: ["Bag Piper","Blender P","D.S.P. Black","Imperial Blue","Iconiq","Mc No.1 Whisky","Mc Luxury","Officer C","Old Tavern","Original C","Royal Stag","Royal Challag","D.K. Whisky","R. Stag Barrel","Teacher H.L.","100 Piper","8PM","Black & White","O.C. Star","Paul Johan","Haywards","M.H. Brandy","OMR Gold R","Mc Rum","B.P. Rum","Old Monk"]
      });
    }
  };

  // Fetch entries from Backend API for a specific owner
  const fetchEntries = async (currentPin) => {
    const pin = currentPin || ownerPin;
    if (!pin) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/entries?owner=${pin}`);
      const data = await res.json();
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch entries:', err);
    } finally {
      setLoading(false);
    }
  };

  // Pull-to-refresh action
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([fetchCatalog(), fetchEntries(ownerPin)]);
    } catch (err) {
      console.error('Refresh error:', err);
    } finally {
      setRefreshing(false);
    }
  };

  // Date Formatting Helper
  const formatDateISO = (d) => d.toISOString().split('T')[0];
  const formatDateShort = (isoStr) => {
    const d = new Date(isoStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };
  const formatDateLong = (isoStr) => {
    const d = new Date(isoStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  };

  const inr = (val) => {
    return '₹ ' + Math.round(val).toLocaleString('en-IN');
  };

  const getActiveSize = () => {
    if (size === '__other') return parseFloat(customSize) || 0;
    return parseFloat(size) || 0;
  };

  // OB Autofill logic matching exact original HTML mockup rules
  const lastKnownCB = (bName, bSize, beforeDateStr) => {
    const rows = entries
      .filter(e => e.brand === bName && e.size === bSize && e.date < beforeDateStr)
      .sort((a, b) => b.date.localeCompare(a.date));
    return rows.length ? rows[0].cb : 0;
  };

  const autoFillOB = () => {
    const bName = brand.trim();
    const bSize = getActiveSize();
    const dStr = formatDateISO(date);
    if (!bName || !bSize) return;

    // Check if entry already exists on this date
    const existing = entries.find(e => e.brand === bName && e.size === bSize && e.date === dStr);
    if (existing && !editingId) {
      setEditingId(existing._id);
      setOb(String(existing.ob));
      setRecp(String(existing.recp));
      setSale(String(existing.sale));
      setRate(String(existing.rate));
    } else if (!existing && editingId) {
      // Do not reset if we are explicitly editing an item
    } else if (!existing) {
      setOb(String(lastKnownCB(bName, bSize, dStr)));
      setRecp('0');
      setSale('0');
    }
  };

  // Custom Animated Modal Alert Config Trigger
  const triggerCustomAlert = (title, message, buttons = []) => {
    setAlertConfig({
      visible: true,
      title,
      message,
      buttons: buttons.map(btn => ({
        ...btn,
        onPress: () => {
          if (btn.onPress) btn.onPress();
          dismissCustomAlert();
        }
      }))
    });
  };

  const dismissCustomAlert = () => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  };

  const handleVerifyPin = async (enteredPin, clearPin) => {
    try {
      const res = await fetch(`${API_URL}/api/verify-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: enteredPin })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setOwnerPin(enteredPin);
          setIsVerified(true);
          await SecureStore.setItemAsync('owner_pin', enteredPin);
          fetchEntries(enteredPin);
          return;
        }
      }
      // Fallback check
      if (enteredPin === '6353') {
        setOwnerPin(enteredPin);
        setIsVerified(true);
        await SecureStore.setItemAsync('owner_pin', enteredPin);
        fetchEntries(enteredPin);
        return;
      }
      triggerCustomAlert('Authentication Failed', 'The PIN code entered is incorrect. Please try again.', [
        { text: 'Okay', onPress: () => { dismissCustomAlert(); clearPin(); } }
      ]);
    } catch (err) {
      console.warn('API verification failed. Falling back to local offline check.', err);
      if (enteredPin === '6353') {
        setOwnerPin(enteredPin);
        setIsVerified(true);
        await SecureStore.setItemAsync('owner_pin', enteredPin);
        fetchEntries(enteredPin);
      } else {
        triggerCustomAlert('Authentication Failed', 'The PIN code entered is incorrect. Please try again.', [
          { text: 'Okay', onPress: () => { dismissCustomAlert(); clearPin(); } }
        ]);
      }
    }
  };

  const handleLogout = async () => {
    try {
      setIsVerified(false);
      setOwnerPin('');
      setEntries([]);
      // Keep the stored PIN when biometrics is enabled — it is the key biometric unlock uses.
      // Only wipe it if biometric login is OFF.
      const bioEnabled = await SecureStore.getItemAsync('biometrics_enabled');
      if (bioEnabled !== 'true') {
        await SecureStore.deleteItemAsync('owner_pin');
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleUpdatePin = async (oldPin, newPin) => {
    try {
      const res = await fetch(`${API_URL}/api/change-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPin, newPin })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        triggerCustomAlert('Success', 'PIN code updated successfully!');
        return true;
      } else {
        triggerCustomAlert('Error', data.error || 'Failed to update PIN.');
        return false;
      }
    } catch (err) {
      console.error('Update pin error:', err);
      triggerCustomAlert('Network Error', 'Connection failed. Could not change PIN.');
      return false;
    }
  };

  const handleToggleBiometrics = async (value) => {
    try {
      if (value) {
        // --- Turning biometrics ON ---
        // 1. Make sure the device actually has usable biometric hardware + an enrolled fingerprint/face.
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        if (!hasHardware || !isEnrolled) {
          setBiometricsAvailable(false);
          setBiometricsEnabled(false);
          triggerCustomAlert(
            'Biometrics Unavailable',
            'No fingerprint or Face ID is set up on this device. Please enrol one in your phone settings first.'
          );
          return;
        }
        setBiometricsAvailable(true);

        // 2. Ask for an ACTUAL biometric scan right now to confirm it works before enabling.
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Confirm your biometric to enable quick unlock',
          fallbackLabel: 'Use PIN',
          cancelLabel: 'Cancel'
        });
        if (!result.success) {
          // Cancelled / failed — leave the switch OFF.
          setBiometricsEnabled(false);
          triggerCustomAlert('Not Enabled', 'Biometric confirmation was cancelled. Biometric login is still OFF.');
          return;
        }

        // 3. The owner PIN is the key biometric unlock will use — make sure it is stored.
        const savedPin = (await SecureStore.getItemAsync('owner_pin')) || ownerPin;
        if (savedPin) {
          await SecureStore.setItemAsync('owner_pin', savedPin);
        }

        setBiometricsEnabled(true);
        await SecureStore.setItemAsync('biometrics_enabled', 'true');
        triggerCustomAlert('Biometric Enabled', 'You can now unlock DesiBarEx with your fingerprint or Face ID.');
      } else {
        // --- Turning biometrics OFF ---
        setBiometricsEnabled(false);
        await SecureStore.setItemAsync('biometrics_enabled', 'false');
        triggerCustomAlert('Biometric Disabled', 'Biometric login has been turned off. You will unlock with your PIN.');
      }
    } catch (err) {
      console.error('Toggle biometrics error:', err);
      setBiometricsEnabled(false);
      triggerCustomAlert('Error', 'Could not update the biometric setting. Please try again.');
    }
  };

  // CRUD Operations
  const handleSaveEntry = async () => {
    const bName = brand.trim();
    const bSize = getActiveSize();
    const dStr = formatDateISO(date);

    if (!bName) {
      triggerCustomAlert('Validation Error', 'Enter a brand name first.');
      return;
    }
    if (!bSize) {
      triggerCustomAlert('Validation Error', 'Enter a valid size.');
      return;
    }

    const valOb = parseFloat(ob) || 0;
    const valRecp = parseFloat(recp) || 0;
    const valSale = parseFloat(sale) || 0;
    const valRate = parseFloat(rate) || 0;
    const total = valOb + valRecp;
    const cb = total - valSale;
    const amount = valSale * valRate;

    const payload = {
      date: dStr,
      brand: bName,
      size: bSize,
      ob: valOb,
      recp: valRecp,
      total,
      sale: valSale,
      cb,
      rate: valRate,
      amount,
      owner: ownerPin
    };

    setLoading(true);
    try {
      let res;
      if (editingId) {
        res = await fetch(`${API_URL}/api/entries/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch(`${API_URL}/api/entries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        triggerCustomAlert('Success', 'Entry saved successfully!');
        handleCancelEdit();
        fetchEntries();
      } else {
        const errorData = await res.json();
        triggerCustomAlert('Error', errorData.error || 'Failed to save entry.');
      }
    } catch (err) {
      console.error('Save error:', err);
      triggerCustomAlert('Network Error', 'Connection failed. Could not save entry.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditEntry = (entry) => {
    setEditingId(entry._id);
    setBrand(entry.brand);
    if (['750', '375', '180', '90', '60'].includes(String(entry.size))) {
      setSize(String(entry.size));
    } else {
      setSize('__other');
      setCustomSize(String(entry.size));
    }
    setDate(new Date(entry.date + 'T00:00:00'));
    setOb(String(entry.ob));
    setRecp(String(entry.recp));
    setSale(String(entry.sale));
    setRate(String(entry.rate));
    animateTabChange('entry', 0);
  };

  const handleDeleteEntry = (id) => {
    triggerCustomAlert(
      'Confirm Delete',
      'Are you sure you want to delete this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const res = await fetch(`${API_URL}/api/entries/${id}`, {
                method: 'DELETE'
              });
              if (res.ok) {
                fetchEntries();
              }
            } catch (err) {
              console.error('Delete error:', err);
              triggerCustomAlert('Error', 'Failed to delete entry.');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setBrand('');
    setRecp('0');
    setSale('0');
    setRate('0');
  };

  const handleResetLedger = () => {
    triggerCustomAlert(
      'Reset Ledger',
      'Clear all saved ledger entries? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset All',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const res = await fetch(`${API_URL}/api/entries?owner=${ownerPin}`, {
                method: 'DELETE'
              });
              if (res.ok) {
                triggerCustomAlert('Reset Complete', 'All entries have been cleared.');
                fetchEntries();
              }
            } catch (err) {
              console.error('Reset error:', err);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  // Tab switching spring animation
  const animateTabChange = (tabName, index) => {
    setActiveTab(tabName);
    Animated.spring(tabSlider, {
      toValue: index,
      useNativeDriver: true,
      tension: 60,
      friction: 9
    }).start();
  };

  // Dashboard calculations
  const getFilteredDates = () => {
    const dates = [...new Set(entries.map(e => e.date))].sort((a, b) => b.localeCompare(a));
    const today = formatDateISO(new Date());

    const getPastDateStr = (days) => {
      const d = new Date();
      d.setDate(d.getDate() - days);
      return formatDateISO(d);
    };

    if (dashFilter === 'today') return dates.filter(d => d === today);
    if (dashFilter === '7d') return dates.filter(d => d >= getPastDateStr(6));
    if (dashFilter === '30d') return dates.filter(d => d >= getPastDateStr(29));
    return dates;
  };

  const filteredDates = getFilteredDates();
  const dashRows = entries.filter(e => filteredDates.includes(e.date));
  const dashTotalAmt = dashRows.reduce((sum, r) => sum + r.amount, 0);
  const dashTotalBottles = dashRows.reduce((sum, r) => sum + r.sale, 0);
  const dashBrandCount = new Set(dashRows.map(r => r.brand)).size;

  const toggleDateExpanded = (dateStr) => {
    setExpandedDates(prev => ({
      ...prev,
      [dateStr]: !prev[dateStr]
    }));
  };

  // Reports Calculations
  const getReportRows = () => {
    const fromStr = formatDateISO(repFrom);
    const toStr = formatDateISO(repTo);
    return entries
      .filter(e => e.date >= fromStr && e.date <= toStr)
      .sort((a, b) => a.date.localeCompare(b.date) || a.brand.localeCompare(b.brand));
  };

  const reportRows = getReportRows();
  const reportCount = reportRows.length;
  const reportBrands = new Set(reportRows.map(r => r.brand)).size;
  const reportBottles = reportRows.reduce((sum, r) => sum + r.sale, 0);
  const reportAmount = reportRows.reduce((sum, r) => sum + r.amount, 0);

  const applyReportPreset = (preset) => {
    setReportPreset(preset);
    const today = new Date();
    if (preset === '7') {
      setRepFrom(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000));
      setRepTo(today);
    } else if (preset === '30') {
      setRepFrom(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000));
      setRepTo(today);
    } else if (preset === 'month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      setRepFrom(firstDay);
      setRepTo(today);
    } else if (preset === 'all') {
      const allDates = entries.map(e => e.date).sort();
      if (allDates.length) {
        setRepFrom(new Date(allDates[0] + 'T00:00:00'));
      }
      setRepTo(today);
    }
  };

  // Font protection & Animated Splash screen loader
  if (!fontsLoaded || showSplash) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#060F22' }}>
        <StatusBar barStyle="light-content" backgroundColor="#060F22" />
        <AnimatedSplash onFinish={() => setShowSplash(false)} />
      </SafeAreaView>
    );
  }

  if (!isVerified) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0B1B33" />
        <PinScreen
          onVerifyPin={handleVerifyPin}
          biometricsAvailable={biometricsAvailable}
          biometricsEnabled={biometricsEnabled}
          onTriggerBiometrics={handleTriggerBiometrics}
        />
        <CustomAlert
          visible={alertConfig.visible}
          title={alertConfig.title}
          message={alertConfig.message}
          buttons={alertConfig.buttons}
          onClose={dismissCustomAlert}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1B33" />
      
      {/* Header component */}
      <Header onSettingsPress={() => setActiveTab('settings')} />

      {/* Tab bar navigation component */}
      <TabBar
        activeTab={activeTab}
        onTabChange={animateTabChange}
        tabSlider={tabSlider}
        containerWidth={tabContainerWidth}
        setContainerWidth={setTabContainerWidth}
      />

      {/* Main Content Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#F1791F']}
              tintColor="#F1791F"
            />
          }
        >
          {loading ? (
            <ShimmerLoader activeTab={activeTab} />
          ) : (
            <View style={styles.viewContainer}>
              {/* TAB 1: LOG ENTRY VIEW */}
              {activeTab === 'entry' && (
                <LogEntryView
                  editingId={editingId}
                  brand={brand}
                  setBrand={setBrand}
                  size={size}
                  customSize={customSize}
                  setCustomSize={setCustomSize}
                  date={date}
                  ob={ob}
                  setOb={setOb}
                  recp={recp}
                  setRecp={setRecp}
                  sale={sale}
                  setSale={setSale}
                  rate={rate}
                  setRate={setRate}
                  setShowSizeDropdown={setShowSizeDropdown}
                  setShowDatePicker={setShowDatePicker}
                  setShowCatalogModal={setShowCatalogModal}
                  handleSaveEntry={handleSaveEntry}
                  handleCancelEdit={handleCancelEdit}
                  formatDateISO={formatDateISO}
                  getActiveSize={getActiveSize}
                  inr={inr}
                />
              )}

              {/* TAB 2: DASHBOARD VIEW */}
              {activeTab === 'dash' && (
                <DashboardView
                  entries={entries}
                  filteredDates={filteredDates}
                  dashFilter={dashFilter}
                  setDashFilter={setDashFilter}
                  dashBrandCount={dashBrandCount}
                  dashTotalAmt={dashTotalAmt}
                  dashTotalBottles={dashTotalBottles}
                  toggleDateExpanded={toggleDateExpanded}
                  expandedDates={expandedDates}
                  handleEditEntry={handleEditEntry}
                  handleDeleteEntry={handleDeleteEntry}
                  formatDateLong={formatDateLong}
                  inr={inr}
                />
              )}

              {/* TAB 3: REPORTS VIEW */}
              {activeTab === 'report' && (
                <ReportsView
                  reportPreset={reportPreset}
                  applyReportPreset={applyReportPreset}
                  repFrom={repFrom}
                  repTo={repTo}
                  setShowRepFromPicker={setShowRepFromPicker}
                  setShowRepToPicker={setShowRepToPicker}
                  reportCount={reportCount}
                  reportBrands={reportBrands}
                  reportBottles={reportBottles}
                  reportAmount={reportAmount}
                  reportRows={reportRows}
                  downloadExcel={downloadExcel}
                  triggerAlert={triggerCustomAlert}
                  formatDateISO={formatDateISO}
                  formatDateShort={formatDateShort}
                  inr={inr}
                />
              )}

              {/* TAB 4: SETTINGS VIEW */}
              {activeTab === 'settings' && (
                <SettingsView
                  onResetLedger={handleResetLedger}
                  onLogout={handleLogout}
                  onUpdatePin={handleUpdatePin}
                  biometricsAvailable={biometricsAvailable}
                  biometricsEnabled={biometricsEnabled}
                  onToggleBiometrics={handleToggleBiometrics}
                  triggerAlert={triggerCustomAlert}
                />
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Pickers */}
      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onValueChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
          onDismiss={() => setShowDatePicker(false)}
        />
      )}
      {showRepFromPicker && (
        <DateTimePicker
          value={repFrom}
          mode="date"
          display="default"
          onValueChange={(event, selectedDate) => {
            setShowRepFromPicker(false);
            if (selectedDate) {
              setRepFrom(selectedDate);
              setReportPreset('');
            }
          }}
          onDismiss={() => setShowRepFromPicker(false)}
        />
      )}
      {showRepToPicker && (
        <DateTimePicker
          value={repTo}
          mode="date"
          display="default"
          onValueChange={(event, selectedDate) => {
            setShowRepToPicker(false);
            if (selectedDate) {
              setRepTo(selectedDate);
              setReportPreset('');
            }
          }}
          onDismiss={() => setShowRepToPicker(false)}
        />
      )}

      {/* Custom Size Selector Modal */}
      <SizeDropdownModal
        visible={showSizeDropdown}
        setSize={setSize}
        onClose={() => setShowSizeDropdown(false)}
      />

      {/* Catalog Search modal */}
      <CatalogModal
        visible={showCatalogModal}
        catalog={catalog}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectBrand={(selected) => {
          setBrand(selected);
          setShowCatalogModal(false);
        }}
        onClose={() => setShowCatalogModal(false)}
      />

      {/* Custom Animated Scale Alert Modal */}
      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        buttons={alertConfig.buttons}
        onClose={dismissCustomAlert}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1B33'
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: '#0B1B33',
    alignItems: 'center',
    justifyContent: 'center'
  },
  splashLogo: {
    width: 90,
    height: 90,
    borderRadius: 22,
    marginBottom: 16
  },
  splashTitle: {
    fontSize: 26,
    color: '#fff',
    fontFamily: 'Sora_800ExtraBold',
    letterSpacing: 0.5
  },
  body: {
    flex: 1,
    backgroundColor: '#F3F5FA'
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100
  },
  viewContainer: {
    flex: 1
  }
});
