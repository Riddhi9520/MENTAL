import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  Heart,
  MessageCircle,
  Users,
  TrendingUp,
  User,
  LogOut,
} from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/utils/auth/useAuth";
import useUser from "@/utils/auth/useUser";

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { signIn, signOut, isReady, auth } = useAuth();
  const { data: user, loading: userLoading } = useUser();
  const [refreshing, setRefreshing] = useState(false);
  const [todaysMood, setTodaysMood] = useState(null);
  const [motivationalContent, setMotivationalContent] = useState(null);
  const [weeklyMoods, setWeeklyMoods] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    try {
      // Load today's motivational content
      const contentResponse = await fetch("/api/motivational?limit=1");
      if (contentResponse.ok) {
        const contentData = await contentResponse.json();
        if (contentData.content && contentData.content.length > 0) {
          setMotivationalContent(contentData.content[0]);
        }
      }

      // Load recent moods for trends
      const moodsResponse = await fetch("/api/mood?limit=7");
      if (moodsResponse.ok) {
        const moodsData = await moodsResponse.json();
        setWeeklyMoods(moodsData.moods || []);

        // Check if user logged mood today
        const today = new Date().toDateString();
        const todayMood = moodsData.moods?.find(
          (mood) => new Date(mood.created_at).toDateString() === today,
        );
        setTodaysMood(todayMood);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadDashboardData();
  }, [loadDashboardData]);

  const getMoodEmoji = (score) => {
    if (score <= 2) return "😢";
    if (score <= 4) return "😔";
    if (score <= 6) return "😐";
    if (score <= 8) return "😊";
    return "😄";
  };

  const getDayName = (date) => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return days[new Date(date).getDay()];
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />

      {/* Header with gradient */}
      <LinearGradient
        colors={["#F9D6E8", "#E0D6F9"]}
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 30,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 8,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 28,
                fontWeight: "bold",
                color: "#1F2937",
                marginBottom: 4,
              }}
            >
              {user ? `Hello, ${user.email.split("@")[0]}!` : "Good Morning"}
            </Text>
            <Text style={{ fontSize: 16, color: "#6B7280" }}>
              How are you feeling today?
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 8 }}>
            {isReady && (
              <>
                {user ? (
                  <TouchableOpacity
                    onPress={() => signOut()}
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                      padding: 8,
                      borderRadius: 8,
                    }}
                  >
                    <LogOut size={20} color="#1F2937" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => signIn()}
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.9)",
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 8,
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    <User
                      size={16}
                      color="#1F2937"
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={{
                        color: "#1F2937",
                        fontSize: 14,
                        fontWeight: "600",
                      }}
                    >
                      Sign In
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Quick Mood Check */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 20,
            marginTop: -15,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
            marginBottom: 20,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#1F2937",
              marginBottom: 15,
            }}
          >
            Today's Mood Check
          </Text>

          {todaysMood ? (
            <View style={{ alignItems: "center" }}>
              <Text style={{ fontSize: 48, marginBottom: 8 }}>
                {getMoodEmoji(todaysMood.mood_score)}
              </Text>
              <Text
                style={{ fontSize: 16, color: "#6B7280", textAlign: "center" }}
              >
                You felt {todaysMood.mood_type} today
              </Text>
              {todaysMood.notes && (
                <Text
                  style={{
                    fontSize: 14,
                    color: "#9CA3AF",
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  "{todaysMood.notes}"
                </Text>
              )}
            </View>
          ) : (
            <TouchableOpacity
              style={{
                backgroundColor: "#6366F1",
                paddingVertical: 12,
                paddingHorizontal: 24,
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
                Log Your Mood
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Weekly Mood Trend */}
        {weeklyMoods.length > 0 && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 15,
              }}
            >
              <TrendingUp size={20} color="#6366F1" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#1F2937",
                  marginLeft: 8,
                }}
              >
                This Week
              </Text>
            </View>

            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              {weeklyMoods.slice(0, 7).map((mood, index) => (
                <View key={mood.id} style={{ alignItems: "center" }}>
                  <Text style={{ fontSize: 24, marginBottom: 4 }}>
                    {getMoodEmoji(mood.mood_score)}
                  </Text>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    {getDayName(mood.created_at)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Daily Inspiration */}
        {motivationalContent && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 15,
              }}
            >
              <MessageCircle size={20} color="#10B981" />
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#1F2937",
                  marginLeft: 8,
                }}
              >
                Daily Inspiration
              </Text>
            </View>

            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#1F2937",
                marginBottom: 8,
              }}
            >
              {motivationalContent.title}
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280", lineHeight: 20 }}>
              {motivationalContent.content}
            </Text>

            <View
              style={{
                backgroundColor: "#F3F4F6",
                paddingVertical: 4,
                paddingHorizontal: 12,
                borderRadius: 12,
                alignSelf: "flex-start",
                marginTop: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: "#6B7280",
                  textTransform: "capitalize",
                }}
              >
                {motivationalContent.category}
              </Text>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 16,
            padding: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: "bold",
              color: "#1F2937",
              marginBottom: 15,
            }}
          >
            Quick Actions
          </Text>

          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#FEF3F2",
                padding: 16,
                borderRadius: 12,
                alignItems: "center",
                marginRight: 8,
              }}
            >
              <Heart size={24} color="#EF4444" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#1F2937",
                  marginTop: 8,
                }}
              >
                Log Mood
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#F0FDF4",
                padding: 16,
                borderRadius: 12,
                alignItems: "center",
                marginHorizontal: 4,
              }}
            >
              <MessageCircle size={24} color="#10B981" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#1F2937",
                  marginTop: 8,
                }}
              >
                Read More
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#F0F9FF",
                padding: 16,
                borderRadius: 12,
                alignItems: "center",
                marginLeft: 8,
              }}
            >
              <Users size={24} color="#0EA5E9" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#1F2937",
                  marginTop: 8,
                }}
              >
                Find Help
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
