<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\StoreSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class StoreSettingController extends Controller
{
    public function edit(): Response
    {
        $setting = StoreSetting::current();

        return Inertia::render('Admin/Settings/Index', [
            'setting' => [
                'store_name' => $setting->store_name,
                'address' => $setting->address ?? '',
                'phone' => $setting->phone ?? '',
                'logo_url' => $setting->logo_url,
                'receipt_footer' => $setting->receipt_footer ?? '',
                'default_min_stock' => $setting->default_min_stock,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'store_name' => ['required', 'string', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:40'],
            'receipt_footer' => ['nullable', 'string', 'max:500'],
            'default_min_stock' => ['required', 'integer', 'min:0', 'max:10000'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
        ], [
            'store_name.required' => 'Nama toko wajib diisi.',
        ]);

        $setting = StoreSetting::current();
        $logoPath = $setting->logo_path;

        if ($request->boolean('remove_logo') && $logoPath) {
            if (Storage::disk('public')->exists($logoPath)) {
                Storage::disk('public')->delete($logoPath);
            }
            $logoPath = null;
        }

        if ($request->hasFile('logo')) {
            if ($logoPath && Storage::disk('public')->exists($logoPath)) {
                Storage::disk('public')->delete($logoPath);
            }
            $logoPath = $request->file('logo')->store('store', 'public');
        }

        $setting->update([
            'store_name' => trim($validated['store_name']),
            'address' => $validated['address'] ? trim($validated['address']) : null,
            'phone' => $validated['phone'] ? trim($validated['phone']) : null,
            'receipt_footer' => $validated['receipt_footer'] ? trim($validated['receipt_footer']) : null,
            'default_min_stock' => (int) $validated['default_min_stock'],
            'logo_path' => $logoPath,
        ]);

        ActivityLog::record(
            action: 'settings.updated',
            description: "Memperbarui pengaturan toko ({$setting->store_name})",
            subject: $setting
        );

        return back()->with('success', 'Pengaturan toko berhasil disimpan.');
    }
}
