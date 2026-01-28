import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../constants/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const scale = (size) => (SCREEN_WIDTH / 375) * size;

const MealPlanDetailScreen = ({ route, navigation }) => {
  const { id, name } = route.params;
  const [mealPlan, setMealPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMealPlanDetails();
  }, []);

  const fetchMealPlanDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/meal-plans/${id}`);
      setMealPlan(response.data.data);
    } catch (error) {
      console.error("Error fetching meal plan details:", error);
      Alert.alert("Error", "Failed to load meal plan details");
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (dayId, itemId) => {
    // The backend doesn't have a specific "remove item" endpoint,
    // but we can use updateMealPlan by filtering the local state and sending it back.
    try {
      const updatedMeals = mealPlan.meals
        .map((day) => {
          if (day._id === dayId) {
            return {
              ...day,
              items: day.items.filter((item) => item._id !== itemId),
            };
          }
          return day;
        })
        .filter((day) => day.items.length > 0);

      await api.put(`/meal-plans/${id}`, { meals: updatedMeals });
      fetchMealPlanDetails(); // Refresh
    } catch (error) {
      console.error("Error removing item:", error);
      Alert.alert("Error", "Failed to remove item from meal plan");
    }
  };

  const renderMealItem = (dayId, item) => (
    <TouchableOpacity
      key={item._id}
      style={styles.mealCard}
      onPress={() =>
        navigation.navigate("RecipeDetail", { id: item.recipe._id })
      }
    >
      <Image source={{ uri: item.recipe.image }} style={styles.mealImage} />
      <View style={styles.mealInfo}>
        <Text style={styles.mealType}>{item.mealType}</Text>
        <Text style={styles.recipeName} numberOfLines={1}>
          {item.recipe.name}
        </Text>
        <Text style={styles.mealMeta}>
          {item.recipe.prepTimeMinutes + item.recipe.cookTimeMinutes} min •{" "}
          {item.servings} Servings
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => removeItem(dayId, item._id)}
        style={styles.removeBtn}
      >
        <Ionicons name="close-circle" size={24} color="#EF4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#223973" />
      </View>
    );
  }

  if (!mealPlan) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#223973" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{mealPlan.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {mealPlan.meals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={80} color="#E0E7FF" />
            <Text style={styles.emptyText}>
              No meals added to this plan yet.
            </Text>
            <TouchableOpacity
              style={styles.exploreBtn}
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={styles.exploreBtnText}>Find Recipes</Text>
            </TouchableOpacity>
          </View>
        ) : (
          mealPlan.meals
            .sort((a, b) => new Date(a.day) - new Date(b.day))
            .map((day) => (
              <View key={day._id} style={styles.daySection}>
                <View style={styles.dayHeader}>
                  <Ionicons name="calendar" size={18} color="#223973" />
                  <Text style={styles.dayTitle}>
                    {new Date(day.day).toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                    })}
                  </Text>
                </View>
                <View style={styles.mealsList}>
                  {day.items.map((item) => renderMealItem(day._id, item))}
                </View>
              </View>
            ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: scale(18), fontWeight: "bold", color: "#223973" },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 20 },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: {
    fontSize: scale(16),
    color: "#999",
    marginTop: 15,
    textAlign: "center",
  },
  exploreBtn: {
    backgroundColor: "#223973",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 15,
    marginTop: 20,
  },
  exploreBtnText: { color: "#fff", fontWeight: "bold" },
  daySection: { marginBottom: 25 },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 15,
  },
  dayTitle: { fontSize: scale(16), fontWeight: "bold", color: "#333" },
  mealsList: { gap: 15 },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FB",
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E9ECEF",
  },
  mealImage: { width: 60, height: 60, borderRadius: 12 },
  mealInfo: { flex: 1, marginLeft: 15 },
  mealType: {
    fontSize: scale(10),
    color: "#223973",
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  recipeName: {
    fontSize: scale(15),
    fontWeight: "bold",
    color: "#333",
    marginTop: 2,
  },
  mealMeta: { fontSize: scale(12), color: "#999", marginTop: 2 },
  removeBtn: { padding: 5 },
});

export default MealPlanDetailScreen;
