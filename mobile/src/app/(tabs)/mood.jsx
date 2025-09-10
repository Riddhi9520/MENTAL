import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Calendar, TrendingUp, Save } from 'lucide-react-native';

export default function MoodTracker() {
  const insets = useSafeAreaInsets();
  const [selectedMood, setSelectedMood] = useState(null);
  const [notes, setNotes] = useState('');
  const [recentMoods, setRecentMoods] = useState([]);
  const [loading, setLoading] = useState(false);

  const moodOptions = [
    { score: 1, emoji: '😢', label: 'Very Sad', color: '#EF4444' },
    { score: 2, emoji: '😔', label: 'Sad', color: '#F97316' },
    { score: 3, emoji: '😕', label: 'Down', color: '#EAB308' },
    { score: 4, emoji: '😐', label: 'Okay', color: '#84CC16' },
    { score: 5, emoji: '🙂', label: 'Good', color: '#22C55E' },
    { score: 6, emoji: '😊', label: 'Happy', color: '#10B981' },
    { score: 7, emoji: '😄', label: 'Great', color: '#06B6D4' },
    { score: 8, emoji: '😁', label: 'Excellent', color: '#3B82F6' },
    { score: 9, emoji: '🤩', label: 'Amazing', color: '#6366F1' },
    { score: 10, emoji: '😍', label: 'Fantastic', color: '#8B5CF6' },
  ];

  const loadRecentMoods = useCallback(async () => {
    try {
      const response = await fetch('/api/mood?limit=10');
      if (response.ok) {
        const data = await response.json();
        setRecentMoods(data.moods || []);
      }
    } catch (error) {
      console.error('Error loading moods:', error);
    }
  }, []);

  useEffect(() => {
    loadRecentMoods();
  }, [loadRecentMoods]);

  const handleSaveMood = async () => {
    if (!selectedMood) {
      Alert.alert('Please select a mood', 'Choose how you\'re feeling to continue');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/mood', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mood_score: selectedMood.score,
          mood_type: selectedMood.label,
          notes: notes.trim() || null,
        }),
      });

      if (response.ok) {
        Alert.alert('Mood Saved!', 'Your mood has been logged successfully');
        setSelectedMood(null);
        setNotes('');
        loadRecentMoods();
      } else {
        throw new Error('Failed to save mood');
      }
    } catch (error) {
      console.error('Error saving mood:', error);
      Alert.alert('Error', 'Failed to save your mood. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={{
        paddingTop: insets.top + 20,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
      }}>
        <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 }}>
          Mood Tracker
        </Text>
        <Text style={{ fontSize: 16, color: '#6B7280' }}>
          How are you feeling right now?
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 20, paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Mood Selection */}
        <View style={{
          backgroundColor: 'white',
          borderRadius: 16,
          padding: 20,
          marginBottom: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 3,
        }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 20 }}>
            Select Your Mood
          </Text>
          
          <View style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 10,
          }}>
            {moodOptions.map((mood) => (
              <TouchableOpacity
                key={mood.score}
                onPress={() => setSelectedMood(mood)}
                style={{
                  width: '18%',
                  aspectRatio: 1,
                  backgroundColor: selectedMood?.score === mood.score ? mood.color + '20' : '#F9FAFB',
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: selectedMood?.score === mood.score ? 2 : 1,
                  borderColor: selectedMood?.score === mood.score ? mood.color : '#E5E7EB',
                }}
              >
                <Text style={{ fontSize: 24, marginBottom: 4 }}>{mood.emoji}</Text>
                <Text style={{
                  fontSize: 10,
                  color: selectedMood?.score === mood.score ? mood.color : '#6B7280',
                  fontWeight: selectedMood?.score === mood.score ? '600' : 'normal',
                  textAlign: 'center',
                }}>
                  {mood.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedMood && (
            <View style={{
              marginTop: 20,
              padding: 16,
              backgroundColor: selectedMood.color + '10',
              borderRadius: 12,
              borderWidth: 1,
              borderColor: selectedMood.color + '30',
            }}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: '#1F2937',
                textAlign: 'center',
              }}>
                You're feeling {selectedMood.label} {selectedMood.emoji}
              </Text>
            </View>
          )}
        </View>

        {/* Notes Section */}
        <View style={{
          backgroundColor: 'white',
          borderRadius: 16,
          padding: 20,
          marginBottom: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 3,
        }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 15 }}>
            Add Notes (Optional)
          </Text>
          
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="What's on your mind? Share your thoughts..."
            multiline
            numberOfLines={4}
            style={{
              borderWidth: 1,
              borderColor: '#E5E7EB',
              borderRadius: 12,
              padding: 12,
              fontSize: 16,
              color: '#1F2937',
              textAlignVertical: 'top',
              minHeight: 100,
            }}
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSaveMood}
          disabled={!selectedMood || loading}
          style={{
            backgroundColor: selectedMood && !loading ? '#6366F1' : '#9CA3AF',
            paddingVertical: 16,
            borderRadius: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
          }}
        >
          <Save size={20} color="white" style={{ marginRight: 8 }} />
          <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>
            {loading ? 'Saving...' : 'Save Mood'}
          </Text>
        </TouchableOpacity>

        {/* Recent Moods */}
        {recentMoods.length > 0 && (
          <View style={{
            backgroundColor: 'white',
            borderRadius: 16,
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
              <TrendingUp size={20} color="#6366F1" />
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginLeft: 8 }}>
                Recent Moods
              </Text>
            </View>
            
            {recentMoods.map((mood) => {
              const moodData = moodOptions.find(m => m.score === mood.mood_score);
              return (
                <View
                  key={mood.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: '#F3F4F6',
                  }}
                >
                  <Text style={{ fontSize: 24, marginRight: 12 }}>
                    {moodData?.emoji || '😐'}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: '#1F2937' }}>
                      {mood.mood_type}
                    </Text>
                    {mood.notes && (
                      <Text style={{ fontSize: 14, color: '#6B7280', marginTop: 2 }}>
                        {mood.notes}
                      </Text>
                    )}
                  </View>
                  <Text style={{ fontSize: 12, color: '#9CA3AF' }}>
                    {formatDate(mood.created_at)}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}