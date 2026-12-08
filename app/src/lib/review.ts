import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { Platform } from 'react-native';

// The App Store / Google Play rating prompt, shown at a good moment: right after someone passes a full exam or mock.
// Apple and Google decide whether the sheet actually appears (Apple shows it at most three times a year), so this only
// asks, and asks rarely. Nothing is sent anywhere; the last-asked date stays on the device.
const KEY = 'paltest.review.v1';
const GAP_DAYS = 120;
const DELAY_MS = 1500;

let asked = false;

/** Ask for a rating after a passed exam, at most once every 120 days. Native apps only; does nothing on the website. */
export function askForReviewAfterPass(): void {
  if (Platform.OS === 'web' || asked) return;
  asked = true;
  setTimeout(() => void ask(), DELAY_MS);
}

async function ask(): Promise<void> {
  try {
    const last = Number(await AsyncStorage.getItem(KEY)) || 0;
    if (Date.now() - last < GAP_DAYS * 86_400_000) return;
    if (!(await StoreReview.hasAction())) return;
    await AsyncStorage.setItem(KEY, String(Date.now()));
    await StoreReview.requestReview();
  } catch {
    // No store on this device (simulator, sideloaded build): nothing to do.
  }
}
