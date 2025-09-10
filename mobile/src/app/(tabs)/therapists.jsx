import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Linking,
  Alert,
} from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Search, MapPin, Star, Phone, Mail, Filter } from "lucide-react-native";

export default function TherapistDirectory() {
  const insets = useSafeAreaInsets();
  const [therapists, setTherapists] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const loadTherapists = useCallback(async () => {
    try {
      let url = "/api/therapists?limit=50";
      if (locationFilter)
        url += `&location=${encodeURIComponent(locationFilter)}`;
      if (specializationFilter)
        url += `&specialization=${encodeURIComponent(specializationFilter)}`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setTherapists(data.therapists || []);
      }
    } catch (error) {
      console.error("Error loading therapists:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [locationFilter, specializationFilter]);

  useEffect(() => {
    loadTherapists();
  }, [loadTherapists]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadTherapists();
  }, [loadTherapists]);

  const handleCall = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    } else {
      Alert.alert(
        "No phone number",
        "This therapist has not provided a phone number",
      );
    }
  };

  const handleEmail = (email) => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
    } else {
      Alert.alert(
        "No email address",
        "This therapist has not provided an email address",
      );
    }
  };

  const filteredTherapists = therapists.filter((therapist) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      therapist.name.toLowerCase().includes(query) ||
      therapist.specialization.toLowerCase().includes(query) ||
      therapist.location.toLowerCase().includes(query)
    );
  });

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} size={14} color="#F59E0B" fill="#F59E0B" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <Star
            key={i}
            size={14}
            color="#F59E0B"
            fill="#F59E0B"
            style={{ opacity: 0.5 }}
          />,
        );
      } else {
        stars.push(<Star key={i} size={14} color="#E5E7EB" />);
      }
    }
    return stars;
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 20,
          backgroundColor: "white",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: "#1F2937",
            marginBottom: 8,
          }}
        >
          Find a Therapist
        </Text>
        <Text style={{ fontSize: 16, color: "#6B7280" }}>
          Connect with qualified mental health professionals
        </Text>
      </View>

      {/* Search and Filters */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 15,
          backgroundColor: "white",
        }}
      >
        {/* Search Bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F9FAFB",
            borderRadius: 12,
            paddingHorizontal: 12,
            marginBottom: 12,
          }}
        >
          <Search size={20} color="#6B7280" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, specialization, or location..."
            style={{
              flex: 1,
              paddingVertical: 12,
              paddingHorizontal: 8,
              fontSize: 16,
              color: "#1F2937",
            }}
          />
        </View>

        {/* Filter Toggle */}
        <TouchableOpacity
          onPress={() => setShowFilters(!showFilters)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 8,
          }}
        >
          <Filter size={16} color="#6366F1" style={{ marginRight: 6 }} />
          <Text style={{ color: "#6366F1", fontSize: 14, fontWeight: "600" }}>
            {showFilters ? "Hide Filters" : "Show Filters"}
          </Text>
        </TouchableOpacity>

        {/* Filter Inputs */}
        {showFilters && (
          <View style={{ marginTop: 12, gap: 12 }}>
            <TextInput
              value={locationFilter}
              onChangeText={setLocationFilter}
              placeholder="Filter by location..."
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                paddingVertical: 12,
                paddingHorizontal: 12,
                fontSize: 16,
                color: "#1F2937",
              }}
            />
            <TextInput
              value={specializationFilter}
              onChangeText={setSpecializationFilter}
              placeholder="Filter by specialization..."
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                paddingVertical: 12,
                paddingHorizontal: 12,
                fontSize: 16,
                color: "#1F2937",
              }}
            />
          </View>
        )}
      </View>

      {/* Therapist List */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingVertical: 15,
          paddingBottom: insets.bottom + 20,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={{ marginTop: 40, alignItems: "center" }}>
            <Text style={{ fontSize: 16, color: "#6B7280" }}>
              Loading therapists...
            </Text>
          </View>
        ) : filteredTherapists.length === 0 ? (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 16,
              padding: 40,
              alignItems: "center",
              marginTop: 20,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                color: "#6B7280",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              No therapists found
            </Text>
            <Text
              style={{ fontSize: 14, color: "#9CA3AF", textAlign: "center" }}
            >
              Try adjusting your search or filter criteria
            </Text>
          </View>
        ) : (
          filteredTherapists.map((therapist) => (
            <View
              key={therapist.id}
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
              {/* Header */}
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "bold",
                    color: "#1F2937",
                    marginBottom: 4,
                  }}
                >
                  {therapist.name}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginRight: 12,
                    }}
                  >
                    {renderStars(therapist.rating || 0)}
                    <Text
                      style={{ fontSize: 14, color: "#6B7280", marginLeft: 6 }}
                    >
                      {therapist.rating
                        ? Number(therapist.rating).toFixed(1)
                        : "No rating"}
                    </Text>
                  </View>

                  {therapist.price_range && (
                    <View
                      style={{
                        backgroundColor: "#EEF2FF",
                        paddingVertical: 2,
                        paddingHorizontal: 8,
                        borderRadius: 6,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          color: "#6366F1",
                          fontWeight: "600",
                        }}
                      >
                        {therapist.price_range}
                      </Text>
                    </View>
                  )}
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <MapPin
                    size={14}
                    color="#6B7280"
                    style={{ marginRight: 4 }}
                  />
                  <Text style={{ fontSize: 14, color: "#6B7280" }}>
                    {therapist.location}
                  </Text>
                </View>

                <Text
                  style={{ fontSize: 16, color: "#6366F1", fontWeight: "600" }}
                >
                  {therapist.specialization}
                </Text>
              </View>

              {/* Bio */}
              {therapist.bio && (
                <Text
                  style={{
                    fontSize: 14,
                    color: "#4B5563",
                    lineHeight: 20,
                    marginBottom: 16,
                  }}
                >
                  {therapist.bio}
                </Text>
              )}

              {/* Contact Buttons */}
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  onPress={() => handleCall(therapist.phone)}
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#10B981",
                    paddingVertical: 12,
                    borderRadius: 12,
                  }}
                >
                  <Phone size={16} color="white" style={{ marginRight: 6 }} />
                  <Text
                    style={{ color: "white", fontSize: 14, fontWeight: "600" }}
                  >
                    Call
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleEmail(therapist.email)}
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "#6366F1",
                    paddingVertical: 12,
                    borderRadius: 12,
                  }}
                >
                  <Mail size={16} color="white" style={{ marginRight: 6 }} />
                  <Text
                    style={{ color: "white", fontSize: 14, fontWeight: "600" }}
                  >
                    Email
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* Help Information */}
        <View
          style={{
            backgroundColor: "#FEF3F2",
            borderRadius: 16,
            padding: 20,
            marginTop: 20,
            borderWidth: 1,
            borderColor: "#FECACA",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              color: "#DC2626",
              marginBottom: 8,
            }}
          >
            Crisis Support
          </Text>
          <Text style={{ fontSize: 14, color: "#7F1D1D", lineHeight: 20 }}>
            If you're experiencing a mental health emergency, please contact:
          </Text>
          <TouchableOpacity
            onPress={() => Linking.openURL("tel:988")}
            style={{ marginTop: 12 }}
          >
            <Text
              style={{
                fontSize: 16,
                color: "#DC2626",
                fontWeight: "600",
                textDecorationLine: "underline",
              }}
            >
              Call 988 - Suicide & Crisis Lifeline
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
