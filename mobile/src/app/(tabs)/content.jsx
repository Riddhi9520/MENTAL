import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Sparkles, Heart, Brain, Smile, Shield } from 'lucide-react-native';

export default function MotivationalContent() {
  const insets = useSafeAreaInsets();
  const [content, setContent] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const categories = [
    { key: null, label: 'All', icon: Sparkles, color: '#6366F1' },
    { key: 'affirmation', label: 'Affirmations', icon: Heart, color: '#EF4444' },
    { key: 'mindfulness', label: 'Mindfulness', icon: Brain, color: '#10B981' },
    { key: 'self-care', label: 'Self Care', icon: Smile, color: '#F59E0B' },
    { key: 'stress-relief', label: 'Stress Relief', icon: Shield, color: '#8B5CF6' },
  ];

  const loadContent = useCallback(async (category = null) => {
    try {
      const url = category 
        ? `/api/motivational?category=${category}&limit=20`
        : '/api/motivational?limit=20';
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setContent(data.content || []);
      }
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadContent(selectedCategory);
  }, [selectedCategory, loadContent]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadContent(selectedCategory);
  }, [selectedCategory, loadContent]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setLoading(true);
  };

  const getCategoryIcon = (categoryKey) => {
    const category = categories.find(cat => cat.key === categoryKey);
    return category ? category.icon : Sparkles;
  };

  const getCategoryColor = (categoryKey) => {
    const category = categories.find(cat => cat.key === categoryKey);
    return category ? category.color : '#6366F1';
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
          Motivation
        </Text>
        <Text style={{ fontSize: 16, color: '#6B7280' }}>
          Daily inspiration for your wellbeing journey
        </Text>
      </View>

      {/* Category Filter */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 15 }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >
          {categories.map((category) => {
            const IconComponent = category.icon;
            const isSelected = selectedCategory === category.key;
            
            return (
              <TouchableOpacity
                key={category.key || 'all'}
                onPress={() => handleCategorySelect(category.key)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: isSelected ? category.color + '20' : 'white',
                  borderWidth: 1,
                  borderColor: isSelected ? category.color : '#E5E7EB',
                }}
              >
                <IconComponent 
                  size={16} 
                  color={isSelected ? category.color : '#6B7280'} 
                  style={{ marginRight: 6 }}
                />
                <Text style={{
                  fontSize: 14,
                  fontWeight: isSelected ? '600' : '500',
                  color: isSelected ? category.color : '#6B7280',
                }}>
                  {category.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Content List */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ 
          paddingHorizontal: 20, 
          paddingBottom: insets.bottom + 20,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <View style={{ marginTop: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 16, color: '#6B7280' }}>Loading inspiration...</Text>
          </View>
        ) : content.length === 0 ? (
          <View style={{
            backgroundColor: 'white',
            borderRadius: 16,
            padding: 40,
            alignItems: 'center',
            marginTop: 20,
          }}>
            <Text style={{ fontSize: 18, color: '#6B7280', textAlign: 'center' }}>
              No content found for this category
            </Text>
            <TouchableOpacity
              onPress={() => handleCategorySelect(null)}
              style={{
                backgroundColor: '#6366F1',
                paddingVertical: 10,
                paddingHorizontal: 20,
                borderRadius: 8,
                marginTop: 16,
              }}
            >
              <Text style={{ color: 'white', fontWeight: '600' }}>
                View All Content
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          content.map((item) => {
            const IconComponent = getCategoryIcon(item.category);
            const categoryColor = getCategoryColor(item.category);
            
            return (
              <View
                key={item.id}
                style={{
                  backgroundColor: 'white',
                  borderRadius: 16,
                  padding: 20,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                {/* Category Badge */}
                <View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 12,
                }}>
                  <View style={{
                    backgroundColor: categoryColor + '10',
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    borderRadius: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                    <IconComponent size={14} color={categoryColor} style={{ marginRight: 4 }} />
                    <Text style={{
                      fontSize: 12,
                      color: categoryColor,
                      fontWeight: '600',
                      textTransform: 'capitalize',
                    }}>
                      {item.category.replace('-', ' ')}
                    </Text>
                  </View>
                </View>

                {/* Title */}
                <Text style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: '#1F2937',
                  marginBottom: 12,
                  lineHeight: 24,
                }}>
                  {item.title}
                </Text>

                {/* Content */}
                <Text style={{
                  fontSize: 16,
                  color: '#4B5563',
                  lineHeight: 24,
                  marginBottom: 16,
                }}>
                  {item.content}
                </Text>

                {/* Footer */}
                <View style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderTopColor: '#F3F4F6',
                }}>
                  <Text style={{
                    fontSize: 12,
                    color: '#9CA3AF',
                  }}>
                    {new Date(item.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                  
                  <TouchableOpacity style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#F3F4F6',
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderRadius: 8,
                  }}>
                    <Heart size={14} color="#6B7280" style={{ marginRight: 4 }} />
                    <Text style={{ fontSize: 12, color: '#6B7280', fontWeight: '500' }}>
                      Save
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        {/* Motivational Quote at Bottom */}
        <View style={{
          backgroundColor: '#6366F1',
          borderRadius: 16,
          padding: 20,
          marginTop: 20,
          alignItems: 'center',
        }}>
          <Sparkles size={24} color="white" style={{ marginBottom: 12 }} />
          <Text style={{
            fontSize: 16,
            color: 'white',
            textAlign: 'center',
            fontStyle: 'italic',
            lineHeight: 24,
          }}>
            "The greatest revolution of our generation is the discovery that human beings, by changing the inner attitudes of their minds, can change the outer aspects of their lives."
          </Text>
          <Text style={{
            fontSize: 14,
            color: 'white',
            opacity: 0.8,
            marginTop: 8,
          }}>
            - William James
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}