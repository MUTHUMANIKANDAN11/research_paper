import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Building, Briefcase, Calendar, Shield } from 'lucide-react';

const ProfilePage = () => {
    const { user } = useAuth();

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    {/* Header Background */}
                    <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700"></div>

                    <div className="px-8 pb-8">
                        {/* Avatar & Name Section */}
                        <div className="relative -mt-16 mb-8 flex flex-col items-center">
                            <div className="w-32 h-32 bg-white rounded-full p-1 shadow-lg">
                                <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center">
                                    <User className="w-16 h-16 text-gray-400" />
                                </div>
                            </div>
                            <h1 className="mt-4 text-3xl font-bold text-gray-900">{user.name}</h1>
                            <p className="text-gray-500 font-medium capitalize">{user.role}</p>
                        </div>

                        {/* Details Grid */}
                        <div className="grid gap-6">
                            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <User className="w-5 h-5 text-blue-600" />
                                    Personal Information
                                </h2>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500 block mb-1">Email Address</label>
                                        <div className="flex items-center gap-2 text-gray-900">
                                            <Mail className="w-4 h-4 text-gray-400" />
                                            {user.email}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500 block mb-1">Member Since</label>
                                        <div className="flex items-center gap-2 text-gray-900">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            {user.createdAt ? formatDate(user.createdAt) : 'N/A'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Building className="w-5 h-5 text-blue-600" />
                                    Academic Details
                                </h2>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500 block mb-1">Institution</label>
                                        <div className="flex items-center gap-2 text-gray-900">
                                            <Building className="w-4 h-4 text-gray-400" />
                                            {user.institution || 'Not specified'}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500 block mb-1">Department</label>
                                        <div className="flex items-center gap-2 text-gray-900">
                                            <Briefcase className="w-4 h-4 text-gray-400" />
                                            {user.department || 'Not specified'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                    <Shield className="w-5 h-5 text-blue-600" />
                                    Account Status
                                </h2>
                                <div className="flex items-center gap-4">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize
                    ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                            user.role === 'reviewer' ? 'bg-green-100 text-green-800' :
                                                'bg-blue-100 text-blue-800'}`}>
                                        {user.role} Account
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
