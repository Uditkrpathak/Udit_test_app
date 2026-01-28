import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Platform } from "react-native";
import api from "../constants/api";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive scaling helper
const scale = (size) => (SCREEN_WIDTH / 375) * size;
const spacing = {
  xs: scale(5),
  sm: scale(10),
  md: scale(15),
  lg: scale(20),
  xl: scale(25),
  xxl: scale(30),
};

const RecipeDetailScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  // Meal Plan States
  const [mealPlanModalVisible, setMealPlanModalVisible] = useState(false);
  const [mealPlans, setMealPlans] = useState([]);
  const [addingToPlan, setAddingToPlan] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [selectedMealType, setSelectedMealType] = useState("Lunch");

  useEffect(() => {
    fetchRecipe();
    checkIfFavorite();
    fetchMealPlans();
  }, []);

  const fetchMealPlans = async () => {
    try {
      const response = await api.get("/meal-plans");
      setMealPlans(response.data.data.mealPlans || []);
    } catch (error) {
      console.error("Error fetching meal plans:", error);
    }
  };

  const handleAddToMealPlan = async () => {
    if (!selectedPlanId) {
      Alert.alert("Error", "Please select a meal plan");
      return;
    }

    try {
      setAddingToPlan(true);
      await api.post(`/meal-plans/${selectedPlanId}/recipes`, {
        day: new Date(), // Adding for today by default for simplicity in mobile demo
        recipeId: id,
        mealType: selectedMealType,
        servings: recipe.servings,
      });
      Alert.alert("Success", "Recipe added to your meal plan!");
      setMealPlanModalVisible(false);
    } catch (error) {
      console.error("Error adding to meal plan:", error);
      Alert.alert("Error", "Failed to add recipe to meal plan");
    } finally {
      setAddingToPlan(false);
    }
  };

  const checkIfFavorite = async () => {
    try {
      const response = await api.get("/users/favorites");
      const favs = response.data.data.recipes || response.data.data || [];
      setIsFavorite(Array.isArray(favs) && favs.some((f) => f._id === id));
    } catch (error) {
      console.error("Error checking favorite:", error);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await api.delete(`/users/favorites/${id}`);
        setIsFavorite(false);
      } else {
        await api.post(`/users/favorites/${id}`);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const confirmDeleteRecipe = () => {
    Alert.alert(
      "Delete Recipe",
      "Are you sure you want to delete this recipe? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: handleDeleteRecipe },
      ],
    );
  };

  const handleDeleteRecipe = async () => {
    try {
      await api.delete(`/recipes/${id}`);
      Alert.alert("Success", "Recipe deleted successfully");
      navigation.goBack();
    } catch (error) {
      console.error("Delete recipe error:", error);
      Alert.alert("Error", "Failed to delete recipe");
    }
  };

  const fetchRecipe = async () => {
    try {
      const response = await api.get(`/recipes/${id}`);
      setRecipe(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#223973" />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Recipe not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Section */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: recipe.image }} style={styles.mainImage} />
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#333" />
            </TouchableOpacity>
            <View style={styles.headerRight}>
              {user && recipe && recipe.userId?._id === user.id && (
                <TouchableOpacity
                  style={[styles.iconButton, { marginRight: 12 }]}
                  onPress={confirmDeleteRecipe}
                >
                  <Ionicons name="trash-outline" size={24} color="#EF4444" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.iconButton}
                onPress={toggleFavorite}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={24}
                  color={isFavorite ? "#F2542D" : "#333"}
                />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.iconButton, { marginLeft: 12 }]}>
                <Ionicons name="share-social-outline" size={24} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Thumbnails */}
          <View style={styles.thumbContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbList}
            >
              <Image source={{ uri: recipe.image }} style={styles.thumbnail} />
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100",
                }}
                style={styles.thumbnail}
              />
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=100",
                }}
                style={styles.thumbnail}
              />
            </ScrollView>
          </View>
        </View>

        {/* Content Section */}
        <View style={styles.content}>
          <View style={styles.infoRow}>
            <Text style={styles.cuisineType}>{recipe.cuisine}</Text>
            <View style={styles.ratingBox}>
              <Ionicons name="star" size={16} color="#FFB800" />
              <Text style={styles.ratingText}>
                {recipe.rating?.toFixed(1) || "0.0"}
              </Text>
            </View>
          </View>

          <View style={styles.titleRow}>
            <Text style={styles.title}>{recipe.name}</Text>
            <View style={styles.vegIcon}>
              <View style={[styles.vegInner, { backgroundColor: "#4CAF50" }]} />
            </View>
          </View>

          {/* Chef Info */}
          <View style={styles.chefSection}>
            <View style={styles.chefLeft}>
              <Image
                source={{
                  uri: "https://ui-avatars.com/api/?name=Chef&background=223973&color=fff",
                }}
                style={styles.chefAvatar}
              />
              <View style={styles.chefDetails}>
                <Text style={styles.recipeBy}>Recipe by</Text>
                <Text style={styles.chefName}>Master Chef</Text>
                <Text style={styles.chefRole}>Verified Professional</Text>
              </View>
            </View>
            <View style={styles.chefActions}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { marginLeft: 12 }]}
              >
                <Ionicons name="call" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descSection}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descText} numberOfLines={3}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
              eiusmod tempor incididunt ut labore et dolore magna aliqua.{" "}
              <Text style={styles.readMore}>Read more</Text>
            </Text>
          </View>

          {/* Info Boxes */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={styles.statIconContainer}>
                <Ionicons name="time-outline" size={20} color="#F2542D" />
              </View>
              <View>
                <Text style={styles.statLabel}>Total Time</Text>
                <Text style={styles.statValue}>
                  {recipe.prepTimeMinutes + recipe.cookTimeMinutes} min
                </Text>
              </View>
            </View>
            <View style={styles.statBox}>
              <View
                style={[
                  styles.statIconContainer,
                  { backgroundColor: "#F0F9FF" },
                ]}
              >
                <Ionicons name="flash-outline" size={20} color="#0EA5E9" />
              </View>
              <View>
                <Text style={styles.statLabel}>Calories</Text>
                <Text style={styles.statValue}>
                  {recipe.caloriesPerServing || "0"} kcal
                </Text>
              </View>
            </View>
          </View>

          {/* Ingredients */}
          <View style={styles.ingredientsSection}>
            <View style={styles.ingredientsHeader}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <View style={styles.servingSelector}>
                <Text style={styles.servingText}>
                  {recipe.servings} Serving
                </Text>
              </View>
            </View>
            {recipe.ingredients.map((item, index) => (
              <View key={index} style={styles.ingredientItem}>
                <View style={styles.ingDot} />
                <Text style={styles.ingText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Instructions */}
          <View style={styles.instructionsContainer}>
            <Text style={styles.sectionTitle}>Cooking Instructions</Text>
            {recipe.instructions.map((step, index) => (
              <View key={index} style={styles.instructionItem}>
                <View style={styles.stepIndicator}>
                  <View style={styles.stepLine} />
                  <View style={styles.stepCircle}>
                    <Text style={styles.stepNumber}>{index + 1}</Text>
                  </View>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.buttonFooter}>
        <View style={styles.footerRow}>
          <TouchableOpacity
            style={styles.planBtn}
            onPress={() => setMealPlanModalVisible(true)}
          >
            <Ionicons name="calendar-outline" size={24} color="#223973" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.cookButton}>
            <Ionicons name="restaurant" size={20} color="#fff" />
            <Text style={styles.cookText}>Start Cooking Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Meal Plan Modal */}
      <Modal
        visible={mealPlanModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMealPlanModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentFixed}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add to Meal Plan</Text>
              <TouchableOpacity onPress={() => setMealPlanModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {mealPlans.length === 0 ? (
              <View style={styles.emptyPlans}>
                <Text style={styles.emptyPlansText}>
                  You have no meal plans yet.
                </Text>
                <TouchableOpacity
                  style={styles.createPlanBtn}
                  onPress={() => {
                    setMealPlanModalVisible(false);
                    navigation.navigate("MealPlan");
                  }}
                >
                  <Text style={styles.createPlanBtnText}>Create a Plan</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.filterLabel}>Select Plan</Text>
                <View style={styles.filterRowList}>
                  {mealPlans.map((plan) => (
                    <TouchableOpacity
                      key={plan._id}
                      style={[
                        styles.planChip,
                        selectedPlanId === plan._id && styles.activePlanChip,
                      ]}
                      onPress={() => setSelectedPlanId(plan._id)}
                    >
                      <Ionicons
                        name="calendar"
                        size={16}
                        color={selectedPlanId === plan._id ? "#fff" : "#223973"}
                      />
                      <Text
                        style={[
                          styles.planChipText,
                          selectedPlanId === plan._id &&
                            styles.activePlanChipText,
                        ]}
                      >
                        {plan.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.filterLabel}>Meal Type</Text>
                <View style={styles.filterRowList}>
                  {["Breakfast", "Lunch", "Dinner", "Snack"].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.planChip,
                        selectedMealType === type && styles.activePlanChip,
                      ]}
                      onPress={() => setSelectedMealType(type)}
                    >
                      <Text
                        style={[
                          styles.planChipText,
                          selectedMealType === type &&
                            styles.activePlanChipText,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={styles.confirmPlanBtn}
                  onPress={handleAddToMealPlan}
                  disabled={addingToPlan}
                >
                  {addingToPlan ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.confirmPlanBtnText}>Add to Plan</Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  imageContainer: { height: SCREEN_HEIGHT * 0.45, position: "relative" },
  mainImage: { width: "100%", height: "100%" },
  headerButtons: {
    position: "absolute",
    top: Platform.OS === "ios" ? 50 : 30,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    zIndex: 10,
  },
  iconButton: {
    width: scale(40),
    height: scale(40),
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerRight: { flexDirection: "row" },
  thumbContainer: {
    position: "absolute",
    bottom: spacing.xxl + 10,
    width: "100%",
  },
  thumbList: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  thumbnail: {
    width: scale(60),
    height: scale(60),
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#fff",
  },

  content: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    marginTop: -scale(40),
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: 120,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  cuisineType: {
    fontSize: scale(12),
    color: "#999",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  ratingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFF9ED",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  ratingText: { fontSize: scale(13), fontWeight: "bold", color: "#FFB800" },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: scale(24),
    fontWeight: "bold",
    color: "#223973",
    flex: 1,
    lineHeight: scale(30),
  },
  vegIcon: {
    width: scale(20),
    height: scale(20),
    borderWidth: 1.5,
    borderColor: "#4CAF50",
    padding: 2,
    borderRadius: 4,
    marginTop: 5,
  },
  vegInner: { flex: 1, borderRadius: 2 },

  chefSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
    backgroundColor: "#F8F9FB",
    padding: spacing.md,
    borderRadius: 20,
  },
  chefLeft: { flexDirection: "row", alignItems: "center" },
  chefAvatar: { width: scale(45), height: scale(45), borderRadius: 22.5 },
  chefDetails: { marginLeft: spacing.md },
  recipeBy: { fontSize: scale(10), color: "#999" },
  chefName: { fontSize: scale(15), fontWeight: "bold", color: "#333" },
  chefRole: { fontSize: scale(11), color: "#999" },
  chefActions: { flexDirection: "row", gap: 10 },
  actionButton: {
    width: scale(36),
    height: scale(36),
    backgroundColor: "#223973",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  descSection: { marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: scale(18),
    fontWeight: "bold",
    color: "#223973",
    marginBottom: spacing.sm,
  },
  descText: { fontSize: scale(14), color: "#666", lineHeight: scale(22) },
  readMore: { color: "#F2542D", fontWeight: "bold" },

  statsRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.xl },
  statBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F4FF",
    padding: spacing.md,
    borderRadius: 18,
  },
  statIconContainer: {
    width: scale(36),
    height: scale(36),
    borderRadius: 10,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.sm,
  },
  statLabel: { fontSize: scale(10), color: "#777" },
  statValue: { fontSize: scale(13), fontWeight: "bold", color: "#223973" },

  ingredientsSection: { marginBottom: spacing.xl },
  ingredientsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  servingSelector: {
    backgroundColor: "#F0F2F5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  servingText: { fontSize: scale(12), color: "#223973", fontWeight: "600" },
  ingredientItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
    backgroundColor: "#FAFBFD",
    padding: spacing.sm,
    borderRadius: 12,
  },
  ingDot: {
    width: 6,
    height: 6,
    backgroundColor: "#223973",
    borderRadius: 3,
    marginRight: spacing.md,
  },
  ingText: { fontSize: scale(14), color: "#444", flex: 1 },

  instructionItem: { flexDirection: "row", marginBottom: spacing.md },
  stepIndicator: { alignItems: "center", marginRight: spacing.md },
  stepLine: {
    position: "absolute",
    top: scale(30),
    bottom: -spacing.md,
    width: 2,
    backgroundColor: "#E0E7FF",
    borderRadius: 1,
  },
  stepCircle: {
    width: scale(30),
    height: scale(30),
    borderRadius: 15,
    backgroundColor: "#223973",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  stepNumber: { color: "#fff", fontSize: scale(13), fontWeight: "bold" },
  stepContent: {
    flex: 1,
    backgroundColor: "#F8F9FB",
    padding: spacing.md,
    borderRadius: 15,
  },
  stepText: { fontSize: scale(14), color: "#444", lineHeight: scale(22) },

  instructionsContainer: { marginBottom: spacing.xl },

  buttonFooter: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 40 : 25,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  footerRow: { flexDirection: "row", gap: 15, alignItems: "center" },
  planBtn: {
    width: scale(55),
    height: scale(55),
    backgroundColor: "#F0F4FF",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D0DBFF",
  },
  cookButton: {
    flex: 1,
    height: scale(55),
    backgroundColor: "#F2542D",
    borderRadius: 18,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    elevation: 8,
    shadowColor: "#F2542D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  cookText: {
    color: "#fff",
    fontSize: scale(16),
    fontWeight: "bold",
    letterSpacing: 0.5,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContentFixed: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: spacing.xl,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  modalTitle: { fontSize: scale(20), fontWeight: "bold", color: "#223973" },
  filterLabel: {
    fontSize: scale(14),
    fontWeight: "bold",
    color: "#333",
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  filterRowList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  planChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  activePlanChip: { backgroundColor: "#223973", borderColor: "#223973" },
  planChipText: { fontSize: scale(13), color: "#4B5563", fontWeight: "500" },
  activePlanChipText: { color: "#fff" },
  confirmPlanBtn: {
    backgroundColor: "#223973",
    height: 55,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  confirmPlanBtnText: {
    color: "#fff",
    fontSize: scale(16),
    fontWeight: "bold",
  },
  emptyPlans: { alignItems: "center", paddingVertical: 20 },
  emptyPlansText: { fontSize: scale(14), color: "#999", marginBottom: 15 },
  createPlanBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#F0F4FF",
    borderRadius: 12,
  },
  createPlanBtnText: { color: "#223973", fontWeight: "bold" },
});

export default RecipeDetailScreen;
