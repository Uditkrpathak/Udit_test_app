import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    TextInput,
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    Modal
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../constants/api';
import { useAuth } from '../hooks/useAuth';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = (size) => (SCREEN_WIDTH / 375) * size;

const ProfileScreen = ({ navigation }) => {
    const { user, logout, updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // Change Password States
    const [passModalVisible, setPassModalVisible] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Form States
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users/profile');
            const data = response.data.data;
            setProfile(data);
            setFirstName(data.firstName || '');
            setLastName(data.lastName || '');
            setEmail(data.email || '');
            setUsername(data.username || '');
            setBio(data.bio || '');
        } catch (error) {
            console.error('Error fetching profile:', error);
            Alert.alert('Error', 'Failed to load profile details');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        if (!firstName || !lastName || !email) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        try {
            setUpdating(true);
            const response = await api.put('/users/profile', { firstName, lastName, username, bio });
            const updatedData = response.data.data;

            // Update global state
            await updateUser(updatedData);

            Alert.alert('Success', 'Profile updated successfully');
            fetchProfile(); // Refresh local fields
        } catch (error) {
            console.error('Update error:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill all password fields');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'New passwords do not match');
            return;
        }

        try {
            await api.put('/users/password', { currentPassword, newPassword });
            Alert.alert('Success', 'Password updated successfully');
            setPassModalVisible(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            console.error('Password error:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to update password');
        }
    };

    const confirmDeleteAccount = () => {
        Alert.alert(
            'Delete Account',
            'Are you sure you want to delete your account? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: handleDeleteAccount }
            ]
        );
    };

    const handleDeleteAccount = async () => {
        try {
            await api.delete('/users/profile');
            logout(); // Log out after deletion
        } catch (error) {
            console.error('Delete error:', error);
            Alert.alert('Error', 'Failed to delete account');
        }
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#223973" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Custom Header with Back Button */}
                <View style={styles.topHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={24} color="#223973" />
                    </TouchableOpacity>
                    <Text style={styles.topHeaderTitle}>Profile Settings</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{ uri: `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=223973&color=fff&size=128` }}
                            style={styles.avatar}
                        />
                        <TouchableOpacity style={styles.editAvatarBtn} onPress={() => Alert.alert('Coming Soon', 'Image upload will be available in the next update!')}>
                            <Ionicons name="camera" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.userName}>{firstName} {lastName}</Text>
                    <Text style={styles.userEmail}>@{username}</Text>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Account Settings</Text>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>First Name</Text>
                        <TextInput
                            style={styles.input}
                            value={firstName}
                            onChangeText={setFirstName}
                            placeholder="First Name"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Last Name</Text>
                        <TextInput
                            style={styles.input}
                            value={lastName}
                            onChangeText={setLastName}
                            placeholder="Last Name"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Username</Text>
                        <TextInput
                            style={styles.input}
                            value={username}
                            onChangeText={setUsername}
                            placeholder="username"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email Address</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: '#F0F2F5', color: '#888' }]}
                            value={email}
                            editable={false}
                            placeholder="Email Address"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Bio</Text>
                        <TextInput
                            style={[styles.input, { height: scale(80), textAlignVertical: 'top' }]}
                            value={bio}
                            onChangeText={setBio}
                            placeholder="Tell us about your culinary interests..."
                            multiline
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.updateBtn, updating && { opacity: 0.7 }]}
                        onPress={handleUpdateProfile}
                        disabled={updating}
                    >
                        {updating ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.updateBtnText}>Save Changes</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* More Actions */}
                <View style={styles.actionsSection}>
                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={() => setPassModalVisible(true)}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#E0E7FF' }]}>
                            <Ionicons name="lock-closed" size={20} color="#223973" />
                        </View>
                        <Text style={styles.actionText}>Change Password</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={() => navigation.navigate('Favorites')}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#FFF0F0' }]}>
                            <Ionicons name="heart" size={20} color="#F2542D" />
                        </View>
                        <Text style={styles.actionText}>My Favourites</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={() => navigation.navigate('MealPlan')}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#F0F9FF' }]}>
                            <Ionicons name="calendar" size={20} color="#0EA5E9" />
                        </View>
                        <Text style={styles.actionText}>My Meal Plans</Text>
                        <Ionicons name="chevron-forward" size={20} color="#ccc" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionItem}
                        onPress={logout}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#F0F2F5' }]}>
                            <Ionicons name="log-out" size={20} color="#666" />
                        </View>
                        <Text style={styles.actionText}>Logout</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionItem, { marginTop: 20 }]}
                        onPress={confirmDeleteAccount}
                    >
                        <View style={[styles.actionIcon, { backgroundColor: '#FEF2F2' }]}>
                            <Ionicons name="trash" size={20} color="#EF4444" />
                        </View>
                        <Text style={[styles.actionText, { color: '#EF4444' }]}>Delete Account</Text>
                    </TouchableOpacity>
                </View>

                {/* Change Password Modal */}
                <Modal
                    visible={passModalVisible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setPassModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Change Password</Text>

                            <TextInput
                                style={styles.modalInput}
                                placeholder="Current Password"
                                secureTextEntry
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                            />
                            <TextInput
                                style={styles.modalInput}
                                placeholder="New Password"
                                secureTextEntry
                                value={newPassword}
                                onChangeText={setNewPassword}
                            />
                            <TextInput
                                style={styles.modalInput}
                                placeholder="Confirm New Password"
                                secureTextEntry
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />

                            <View style={styles.modalButtons}>
                                <TouchableOpacity
                                    style={[styles.modalBtn, styles.cancelBtn]}
                                    onPress={() => setPassModalVisible(false)}
                                >
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.modalBtn, styles.confirmBtn]}
                                    onPress={handleChangePassword}
                                >
                                    <Text style={styles.confirmText}>Update</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    topHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
    topHeaderTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#223973' },
    profileHeader: { alignItems: 'center', paddingVertical: 30, backgroundColor: '#FBFCFE' },
    avatarContainer: { position: 'relative', marginBottom: 15 },
    avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#fff', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
    editAvatarBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#223973',
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff'
    },
    userName: { fontSize: scale(20), fontWeight: 'bold', color: '#223973' },
    userEmail: { fontSize: scale(14), color: '#999', marginTop: 4 },
    formSection: { padding: 25 },
    sectionTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#333', marginBottom: 20 },
    inputGroup: { marginBottom: 20 },
    label: { fontSize: scale(12), color: '#777', marginBottom: 8, fontWeight: '600' },
    input: {
        backgroundColor: '#F8F9FB',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 12,
        fontSize: scale(14),
        color: '#333',
        borderWidth: 1,
        borderColor: '#E9ECEF'
    },
    updateBtn: {
        backgroundColor: '#223973',
        height: 55,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        elevation: 4
    },
    updateBtnText: { color: '#fff', fontSize: scale(16), fontWeight: 'bold' },
    actionsSection: { paddingHorizontal: 25 },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#f8f9fa'
    },
    actionIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    actionText: { flex: 1, fontSize: scale(15), color: '#444', fontWeight: '500' },

    // Modal Styles
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#fff', width: '85%', padding: 25, borderRadius: 25 },
    modalTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#223973', marginBottom: 20 },
    modalInput: { backgroundColor: '#F3F4F6', borderRadius: 12, padding: 15, fontSize: scale(14), marginBottom: 15 },
    modalButtons: { flexDirection: 'row', gap: 15, marginTop: 10 },
    modalBtn: { flex: 1, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
    cancelBtn: { backgroundColor: '#F3F4F6' },
    confirmBtn: { backgroundColor: '#223973' },
    cancelText: { color: '#666', fontWeight: 'bold' },
    confirmText: { color: '#fff', fontWeight: 'bold' }
});

export default ProfileScreen;
