'use client'

import { useState } from 'react'
import { Plane, MapPin, Calendar, DollarSign, Users, Sparkles, Check, Loader2, Home, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface Itinerary {
  destination: string
  budget: number
  days: number
  travelType: string
  interests: string[]
  departureDate: string
  overview: string
  flights: {
    outbound: {
      airline: string
      time: string
      price: number
    }
    return: {
      airline: string
      time: string
      price: number
    }
  }
  hotels: {
    name: string
    type: string
    pricePerNight: number
    totalPrice: number
    amenities: string[]
    description: string
  }
  days: {
    day: number
    title: string
    date: string
    activities: {
      time: string
      activity: string
      location: string
      cost: number
    }[]
  }[]
  budgetBreakdown: {
    category: string
    amount: number
    percentage: number
  }[]
  totalCost: number
  budgetStatus: string
}

export default function TravelPlanner() {
  const [destination, setDestination] = useState('')
  const [budget, setBudget] = useState([30000])
  const [days, setDays] = useState(5)
  const [travelType, setTravelType] = useState('couple')
  const [interests, setInterests] = useState<string[]>(['beach'])
  const [departureDate, setDepartureDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [itinerary, setItinerary] = useState<Itinerary | null>(null)

  const interestOptions = [
    { id: 'beach', label: 'Beach', icon: '🏖️' },
    { id: 'adventure', label: 'Adventure', icon: '🎢' },
    { id: 'food', label: 'Food', icon: '🍜' },
    { id: 'history', label: 'History', icon: '🏛️' },
    { id: 'culture', label: 'Culture', icon: '🎭' },
    { id: 'nature', label: 'Nature', icon: '🌿' },
    { id: 'nightlife', label: 'Nightlife', icon: '🌃' },
    { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  ]

  const handleInterestToggle = (interestId: string) => {
    setInterests((prev) =>
      prev.includes(interestId)
        ? prev.filter((i) => i !== interestId)
        : [...prev, interestId]
    )
  }

  const handleGenerateItinerary = async () => {
    if (!destination || budget[0] === 0 || days < 1 || !departureDate) {
      alert('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/travel/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          budget: budget[0],
          days,
          travelType,
          interests,
          departureDate,
        }),
      })

      // Check if response is OK
      if (!response.ok) {
        const text = await response.text()
        console.error('API Error Response:', text)

        // Special handling for 502/504 errors
        if (response.status === 502) {
          alert('Request timed out. The AI is taking longer than expected. Please try again in a moment.')
        } else if (response.status === 504) {
          alert('Request timed out. Please try again.')
        } else {
          alert(`Server error: ${response.status} - ${response.statusText}`)
        }
        return
      }

      // Try to parse as JSON
      let data
      try {
        data = await response.json()
      } catch (parseError) {
        const text = await response.text()
        console.error('Failed to parse response as JSON:', text)
        alert('Invalid response from server. Please try again.')
        return
      }

      if (data.success) {
        setItinerary(data.itinerary)
      } else {
        alert(data.error || 'Failed to generate itinerary')
      }
    } catch (error) {
      console.error('Error generating itinerary:', error)
      alert('An error occurred while generating your itinerary. Please check the console for details.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setDestination('')
    setBudget([30000])
    setDays(5)
    setTravelType('couple')
    setInterests(['beach'])
    setDepartureDate('')
    setItinerary(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-amber-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                <Plane className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 dark:from-amber-400 dark:to-orange-400 bg-clip-text text-transparent">
                  AI Travel Planner
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Plan your perfect trip with AI</p>
              </div>
            </div>
            {itinerary && (
              <Button
                onClick={handleReset}
                variant="outline"
                className="gap-2 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950"
              >
                <Home className="w-4 h-4" />
                New Trip
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!itinerary ? (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Hero Section */}
            <div className="text-center space-y-4 py-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-full border border-amber-300 dark:border-amber-700">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="text-sm font-medium text-amber-700 dark:text-amber-300">AI-Powered Travel Planning</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
                Plan Your Dream Trip
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Tell us where you want to go and let AI create a personalized itinerary with flights, hotels, activities, and budget breakdown
              </p>
            </div>

            {/* Input Form */}
            <Card className="shadow-2xl border-2 border-amber-200 dark:border-amber-800">
              <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950">
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <MapPin className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                  Trip Details
                </CardTitle>
                <CardDescription>Fill in your travel preferences below</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Destination */}
                <div className="space-y-2">
                  <Label htmlFor="destination" className="text-base font-semibold">
                    Destination <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="destination"
                      placeholder="e.g., Goa, Jaipur, Kerala, Manali"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="pl-10 h-12 text-base border-2 focus:border-amber-500"
                    />
                  </div>
                </div>

                {/* Departure Date */}
                <div className="space-y-2">
                  <Label htmlFor="departureDate" className="text-base font-semibold">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    Departure Date <span className="text-red-500">*</span>
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-left font-normal ${!departureDate ? 'text-gray-500' : ''}`}
                      >
                        {departureDate || 'Select departure date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Input
                        type="date"
                        id="departureDate"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="border-0 focus:ring-2 focus:ring-amber-500"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Budget */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    Budget: ₹{budget[0].toLocaleString('en-IN')}
                  </Label>
                  <Slider
                    value={budget}
                    onValueChange={setBudget}
                    max={200000}
                    min={5000}
                    step={5000}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>₹5,000</span>
                    <span>₹2,00,000</span>
                  </div>
                </div>

                {/* Days */}
                <div className="space-y-2">
                  <Label htmlFor="days" className="text-base font-semibold">
                    Number of Days <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center gap-4">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDays(Math.max(1, days - 1))}
                        className="w-10 h-10 rounded-full"
                      >
                        -
                      </Button>
                      <span className="text-2xl font-bold min-w-[3rem] text-center">{days}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDays(Math.min(15, days + 1))}
                        className="w-10 h-10 rounded-full"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Travel Type */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Travel Type
                  </Label>
                  <RadioGroup value={travelType} onValueChange={setTravelType} className="grid grid-cols-3 gap-3">
                    <div
                      className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        travelType === 'solo'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                      onClick={() => setTravelType('solo')}
                    >
                      <RadioGroupItem value="solo" id="solo" className="sr-only" />
                      <span className="text-2xl">🧑</span>
                      <span className="font-medium">Solo</span>
                    </div>
                    <div
                      className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        travelType === 'couple'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                      onClick={() => setTravelType('couple')}
                    >
                      <RadioGroupItem value="couple" id="couple" className="sr-only" />
                      <span className="text-2xl">👫</span>
                      <span className="font-medium">Couple</span>
                    </div>
                    <div
                      className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        travelType === 'family'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                      onClick={() => setTravelType('family')}
                    >
                      <RadioGroupItem value="family" id="family" className="sr-only" />
                      <span className="text-2xl">👨‍👩‍👧‍👦</span>
                      <span className="font-medium">Family</span>
                    </div>
                  </RadioGroup>
                </div>

                {/* Interests */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold">Interests (Select multiple)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {interestOptions.map((interest) => (
                      <div
                        key={interest.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                          interests.includes(interest.id)
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                            : 'border-gray-200 hover:border-amber-300'
                        }`}
                        onClick={() => handleInterestToggle(interest.id)}
                      >
                        <Checkbox
                          id={interest.id}
                          checked={interests.includes(interest.id)}
                          className="border-2"
                        />
                        <span className="text-xl">{interest.icon}</span>
                        <span className="font-medium">{interest.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerateItinerary}
                  disabled={loading}
                  size="lg"
                  className="w-full h-14 text-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating Your Trip...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate AI Itinerary
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Itinerary Header */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl p-8 text-white shadow-2xl">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-2">
                    {typeof itinerary.destination === 'string' ? itinerary.destination : 'Destination'} Trip
                  </h2>
                  <p className="text-amber-100 text-lg">
                    {typeof itinerary.overview === 'string' ? itinerary.overview : 'Your personalized travel itinerary'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Badge className="bg-white/20 text-white hover:bg-white/30 text-base px-4 py-2">
                    {typeof itinerary.days === 'number' ? itinerary.days : days} Days
                  </Badge>
                  <Badge className="bg-white/20 text-white hover:bg-white/30 text-base px-4 py-2">
                    {travelType.charAt(0).toUpperCase() + travelType.slice(1)}
                  </Badge>
                  <Badge
                    className={`text-base px-4 py-2 ${
                      typeof itinerary.budgetStatus === 'string' && itinerary.budgetStatus === 'within budget'
                        ? 'bg-green-500 hover:bg-green-600'
                        : typeof itinerary.budgetStatus === 'string' && itinerary.budgetStatus === 'over budget'
                        ? 'bg-red-500 hover:bg-red-600'
                        : 'bg-yellow-500 hover:bg-yellow-600'
                    }`}
                  >
                    ₹{typeof itinerary.totalCost === 'number' ? itinerary.totalCost.toLocaleString('en-IN') : '0'} / ₹{typeof itinerary.budget === 'number' ? itinerary.budget.toLocaleString('en-IN') : '0'}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Tabs for different sections */}
            <Tabs defaultValue="days" className="w-full">
              <TabsList className="grid w-full grid-cols-4 h-auto p-1 bg-white dark:bg-gray-800 shadow-lg">
                <TabsTrigger value="days" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white gap-2 py-3">
                  <Calendar className="w-4 h-4" />
                  Day Plan
                </TabsTrigger>
                <TabsTrigger value="flights" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white gap-2 py-3">
                  <Plane className="w-4 h-4" />
                  Flights
                </TabsTrigger>
                <TabsTrigger value="hotels" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white gap-2 py-3">
                  <MapPin className="w-4 h-4" />
                  Hotels
                </TabsTrigger>
                <TabsTrigger value="budget" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white gap-2 py-3">
                  <DollarSign className="w-4 h-4" />
                  Budget
                </TabsTrigger>
              </TabsList>

              {/* Day-wise Plan */}
              <TabsContent value="days" className="space-y-4 mt-6">
                {itinerary.days && itinerary.days.length > 0 ? (
                  itinerary.days.map((day) => (
                    <Card key={day.day || Math.random()} className="shadow-lg border-2 border-amber-100 dark:border-amber-900">
                      <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950">
                        <CardTitle className="flex items-center gap-2">
                          <div className="w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center text-white font-bold">
                            {typeof day.day === 'number' ? day.day : '?'}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {typeof day.title === 'string' ? day.title : 'Day Plan'}
                              </p>
                              {typeof day.date === 'string' && day.date && (
                                <Badge className="bg-amber-200 text-amber-700 dark:bg-amber-900 dark:text-amber-300 text-sm ml-2">
                                  {day.date}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-4 space-y-3">
                        {day.activities && Array.isArray(day.activities) ? (
                          day.activities.map((activity, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
                            >
                              <div className="flex-shrink-0 w-20 text-sm font-medium text-amber-600 dark:text-amber-400">
                                {typeof activity.time === 'string' ? activity.time : ''}
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-gray-900 dark:text-white">
                                  {typeof activity.activity === 'string' ? activity.activity : 'Activity'}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {typeof activity.location === 'string' ? activity.location : ''}
                                </p>
                              </div>
                              <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                                ₹{typeof activity.cost === 'number' ? activity.cost.toLocaleString('en-IN') : '0'}
                              </Badge>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 dark:text-gray-400">No activities planned for this day.</p>
                        )}
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No day plans available.</p>
                )}
              </TabsContent>

              {/* Flights */}
              <TabsContent value="flights" className="space-y-4 mt-6">
                {itinerary.flights ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    <Card className="shadow-lg border-2 border-blue-100 dark:border-blue-900">
                      <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
                        <CardTitle className="flex items-center gap-2">
                          <Plane className="w-6 h-6 text-blue-600" />
                          Outbound Flight
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-6 space-y-4">
                        <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Airline</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                              {typeof itinerary.flights.outbound?.airline === 'string' ? itinerary.flights.outbound.airline : 'N/A'}
                            </p>
                          </div>
                          <Badge className="bg-blue-500 text-white text-base px-4 py-2">
                            {typeof itinerary.flights.outbound?.time === 'string' ? itinerary.flights.outbound.time : 'N/A'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/30 rounded-lg">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Price</p>
                          <p className="text-2xl font-bold text-green-600">
                            ₹{typeof itinerary.flights.outbound?.price === 'number' ? itinerary.flights.outbound.price.toLocaleString('en-IN') : '0'}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="shadow-lg border-2 border-orange-100 dark:border-orange-900">
                      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
                        <CardTitle className="flex items-center gap-2">
                          <Plane className="w-6 h-6 text-orange-600 rotate-180" />
                          Return Flight
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-6 space-y-4">
                        <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-950/30 rounded-lg">
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Airline</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                              {typeof itinerary.flights.return?.airline === 'string' ? itinerary.flights.return.airline : 'N/A'}
                            </p>
                          </div>
                          <Badge className="bg-orange-500 text-white text-base px-4 py-2">
                            {typeof itinerary.flights.return?.time === 'string' ? itinerary.flights.return.time : 'N/A'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/30 rounded-lg">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Price</p>
                          <p className="text-2xl font-bold text-green-600">
                            ₹{typeof itinerary.flights.return?.price === 'number' ? itinerary.flights.return.price.toLocaleString('en-IN') : '0'}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No flight information available.</p>
                )}
              </TabsContent>

              {/* Hotels */}
              <TabsContent value="hotels" className="mt-6">
                {itinerary.hotels ? (
                  <Card className="shadow-lg border-2 border-purple-100 dark:border-purple-900">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="w-6 h-6 text-purple-600" />
                        {typeof itinerary.hotels.name === 'string' ? itinerary.hotels.name : 'Hotel'}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {typeof itinerary.hotels.type === 'string' ? itinerary.hotels.type : 'N/A'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-4">
                      <p className="text-gray-700 dark:text-gray-300 text-lg">
                        {typeof itinerary.hotels.description === 'string' ? itinerary.hotels.description : 'No description available.'}
                      </p>

                      <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/30 rounded-lg">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Price per night</p>
                          <p className="text-2xl font-bold text-green-600">
                            ₹{typeof itinerary.hotels.pricePerNight === 'number' ? itinerary.hotels.pricePerNight.toLocaleString('en-IN') : '0'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600 dark:text-gray-400">{days} nights total</p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            ₹{typeof itinerary.hotels.totalPrice === 'number' ? itinerary.hotels.totalPrice.toLocaleString('en-IN') : '0'}
                          </p>
                        </div>
                      </div>

                      {itinerary.hotels.amenities && Array.isArray(itinerary.hotels.amenities) && (
                        <div>
                          <p className="font-semibold mb-3 text-gray-900 dark:text-white">Amenities</p>
                          <div className="flex flex-wrap gap-2">
                            {itinerary.hotels.amenities.map((amenity, idx) => (
                              <Badge key={idx} variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 text-base px-3 py-1">
                                <Check className="w-3 h-3 mr-1" />
                                {typeof amenity === 'string' ? amenity : ''}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No hotel information available.</p>
                )}
              </TabsContent>

              {/* Budget Breakdown */}
              <TabsContent value="budget" className="mt-6">
                <Card className="shadow-lg border-2 border-green-100 dark:border-green-900">
                  <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-6 h-6 text-green-600" />
                      Budget Breakdown
                    </CardTitle>
                    <CardDescription>Detailed cost analysis of your trip</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    {itinerary.budgetBreakdown && Array.isArray(itinerary.budgetBreakdown) && itinerary.budgetBreakdown.length > 0 ? (
                      itinerary.budgetBreakdown.map((item, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {typeof item.category === 'string' ? item.category : 'Category'}
                            </span>
                            <div className="text-right">
                              <span className="text-lg font-bold text-gray-900 dark:text-white">
                                ₹{typeof item.amount === 'number' ? item.amount.toLocaleString('en-IN') : '0'}
                              </span>
                              <span className="text-sm text-gray-500 ml-2">({typeof item.percentage === 'number' ? item.percentage : '0'}%)</span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all duration-1000"
                              style={{ width: `${typeof item.percentage === 'number' ? item.percentage : 0}%` }}
                            />
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400">No budget breakdown available.</p>
                    )}

                    <div className="mt-6 p-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950 dark:to-orange-950 rounded-xl border-2 border-amber-200 dark:border-amber-800">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Total Cost</p>
                          <p className="text-3xl font-bold text-gray-900 dark:text-white">
                            ₹{typeof itinerary.totalCost === 'number' ? itinerary.totalCost.toLocaleString('en-IN') : '0'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Your Budget</p>
                          <p className="text-3xl font-bold text-gray-900 dark:text-white">
                            ₹{typeof itinerary.budget === 'number' ? itinerary.budget.toLocaleString('en-IN') : '0'}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-amber-200 dark:border-amber-800">
                        <Badge
                          className={`text-base px-4 py-2 ${
                            typeof itinerary.budgetStatus === 'string' && itinerary.budgetStatus === 'within budget'
                              ? 'bg-green-500 hover:bg-green-600'
                              : typeof itinerary.budgetStatus === 'string' && itinerary.budgetStatus === 'over budget'
                              ? 'bg-red-500 hover:bg-red-600'
                              : 'bg-yellow-500 hover:bg-yellow-600'
                          }`}
                        >
                          {typeof itinerary.budgetStatus === 'string'
                            ? itinerary.budgetStatus.charAt(0).toUpperCase() + itinerary.budgetStatus.slice(1)
                            : 'Unknown'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            ✨ Built with AI • Plan your perfect trip with AI Travel Planner
          </p>
        </div>
      </footer>
    </div>
  )
}
