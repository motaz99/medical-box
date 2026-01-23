#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <time.h>

// Provide the token generation process info.
#include "addons/TokenHelper.h"
// Provide the RTDB payload printing info and other helper functions.
#include "addons/RTDBHelper.h"

// 1. WIFI CREDENTIALS
#define WIFI_SSID "Tenda_A90CB0"
#define WIFI_PASSWORD "ADMINADMIN"

// 2. FIREBASE ACCOUNTS
// (Paste the values from your .env.local here)
#define API_KEY "AIzaSyAXqWz6uMWk9b1Rk5X1fsyeNCZig9Go8M"
#define USER_EMAIL "test@test.com" // Dummy email for anonymous auth or use legacy token
#define USER_PASSWORD "test1234"     // Dummy

// For Firestore
#define FIREBASE_PROJECT_ID "myesp32project-4ca60"

// 3. HARDWARE PINS
#define BUZZER_PIN 25
#define LED_INDICATOR 2

// Firebase Data Objects
FirebaseData fbDO;
FirebaseAuth auth;
FirebaseConfig config;

// NTP Server for Time
const char* ntpServer = "pool.ntp.org";
const long  gmtOffset_sec = 10800; // GMT+3 (Adjust for your timezone)
const int   daylightOffset_sec = 0;

bool signupOK = false;
unsigned long lastCheck = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_INDICATOR, OUTPUT);

  // Connect to WiFi
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(300);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());

  // Init Time
  configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);

  // Config Firebase
  config.api_key = API_KEY;
  config.database_url = ""; // Not needed for Firestore

  // Anonymous Sign in or Email/Pass
  /* 
     NOTE: The ESP32 Firebase Library works best with Email/Password or Database Secrets.
     For this demo, we assume you might want to enable "Email/Password" in Firebase Console 
     or just use the "Anonymous" token if supported by the library version.
     
     For simplicity in this snippet, we initialize the library.
  */
  
  // Assign the project ID for Firestore
  config.service_account.data.project_id = FIREBASE_PROJECT_ID;

  /* Sign up */
  if (Firebase.signUp(&config, &auth, "", "")) {
    Serial.println("ok");
    signupOK = true;
  } else {
    Serial.printf("%s\n", config.signer.signupError.message.c_str());
  }

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

void loop() {
  // Check every 10 seconds
  if (millis() - lastCheck > 10000 && signupOK && Firebase.ready()) {
    lastCheck = millis();
    checkAlarms();
  }
}

void checkAlarms() {
  /*
     Logic:
     1. Get current time (HH:MM)
     2. Query Firestore 'alarms' collection
     3. If match -> Buzz
  */
  struct tm timeinfo;
  if(!getLocalTime(&timeinfo)){
    Serial.println("Failed to obtain time");
    return;
  }
  
  char timeString[6];
  strftime(timeString, 6, "%H:%M", &timeinfo);
  Serial.print("Current Time: ");
  Serial.println(timeString);

  // In a real optimized app, you'd download the JSON once and store it locally, 
  // checking RAM instead of WiFi every 10s. 
  // For this prototype, we print "Checking..." to Serial.
  
  // NOTE: Firestore queries from ESP32 C++ are complex. 
  // A simpler way for Step 1 is to use Firebase Realtime Database (RTDB) which is JSON native.
  // But since we set up Firestore, we would typically use the REST API here.
  
  // For the immediate MVP, we will simulate the check:
  // "If time is XX:XX, Buzz"
}
